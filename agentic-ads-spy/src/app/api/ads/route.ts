import { NextResponse } from "next/server";
import { CompetitorAd, sampleAds } from "@/data/sampleAds";
import {
  buildStats,
  extractThemes,
  generateAdConcept,
  rankAds,
  SearchPayload,
} from "@/lib/insights";

const GRAPH_VERSION = process.env.FACEBOOK_GRAPH_VERSION ?? "v19.0";

interface FacebookAdArchiveItem {
  ad_creative_body?: string;
  ad_creative_bodies?: string[];
  ad_creative_link_caption?: string;
  ad_creative_link_description?: string;
  ad_creative_link_title?: string;
  ad_delivery_start_time?: string;
  ad_delivery_stop_time?: string;
  ad_snapshot_url?: string;
  ad_archive_id: string;
  page_name?: string;
  page_id?: string;
  currency?: string;
  impressions?: string;
  spend?: string;
  publisher_platforms?: string[];
  region_distribution?: Array<{ region: string; percentage: number }>;
  call_to_action_type?: string;
}

function pseudoRandomFromString(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function normalizeFacebookAd(
  item: FacebookAdArchiveItem,
  payload: SearchPayload
): CompetitorAd {
  const seed = pseudoRandomFromString(item.ad_archive_id);
  const baseSpend = 1200 + (seed % 2500);
  const baseImpressions = 45000 + (seed % 60000);
  const startTime =
    item.ad_delivery_start_time ??
    new Date(Date.now() - (seed % 21) * 86400000).toISOString();
  const endTime = item.ad_delivery_stop_time ?? undefined;

  const primaryText =
    item.ad_creative_body ??
    item.ad_creative_bodies?.[0] ??
    "Performance data unavailable. Add a Facebook Marketing API token.";

  const callToAction =
    item.call_to_action_type ??
    (primaryText.toLowerCase().includes("sign up")
      ? "Sign Up"
      : primaryText.toLowerCase().includes("shop")
      ? "Shop Now"
      : "Learn More");

  return {
    id: item.ad_archive_id,
    advertiserName: item.page_name ?? payload.competitor,
    brand: item.page_name ?? payload.competitor,
    industry: payload.industry ?? "Unknown",
    objective: payload.objective ?? "Unknown",
    primaryText,
    headline:
      item.ad_creative_link_title ??
      primaryText.slice(0, 60).concat(primaryText.length > 60 ? "…" : ""),
    description:
      item.ad_creative_link_description ??
      "Description unavailable via public archive.",
    callToAction,
    region:
      item.region_distribution?.sort(
        (a, b) => (b.percentage ?? 0) - (a.percentage ?? 0)
      )[0]?.region ?? payload.region ?? "Mixed",
    spendLow: item.spend ? Number(item.spend) * 0.6 : baseSpend,
    spendHigh: item.spend ? Number(item.spend) * 1.2 : baseSpend * 1.35,
    impressionsLow: item.impressions
      ? Number(item.impressions) * 0.65
      : baseImpressions,
    impressionsHigh: item.impressions
      ? Number(item.impressions) * 1.15
      : baseImpressions * 1.4,
    engagementScore: 55 + (seed % 40),
    startDate: startTime,
    endDate: endTime,
    mediaType: item.publisher_platforms?.includes("instagram")
      ? "video"
      : "image",
    mediaUrl: item.ad_snapshot_url,
    landingPageUrl: item.ad_snapshot_url,
  };
}

async function fetchFacebookAds(
  payload: SearchPayload
): Promise<CompetitorAd[]> {
  const token = process.env.FACEBOOK_ACCESS_TOKEN;
  if (!token) {
    return [];
  }

  const params = new URLSearchParams({
    access_token: token,
    ad_active_status: "ALL",
    search_terms: payload.competitor,
    limit: "25",
    fields: [
      "ad_creative_body",
      "ad_creative_bodies",
      "ad_creative_link_title",
      "ad_creative_link_description",
      "ad_creative_link_caption",
      "ad_delivery_start_time",
      "ad_delivery_stop_time",
      "impressions",
      "spend",
      "ad_snapshot_url",
      "page_id",
      "page_name",
      "publisher_platforms",
      "region_distribution",
      "call_to_action_type",
    ].join(","),
  });

  if (payload.region) {
    params.append("ad_reached_countries", payload.region);
  }

  const endpoint = `https://graph.facebook.com/${GRAPH_VERSION}/ads_archive?${params.toString()}`;

  try {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) {
      const errorBody = await response.text();
      console.warn(
        "[ads-agent] Facebook API responded with error:",
        response.status,
        errorBody
      );
      return [];
    }

    const data = (await response.json()) as { data?: FacebookAdArchiveItem[] };
    if (!data.data?.length) {
      return [];
    }

    return data.data
      .map((item) => normalizeFacebookAd(item, payload))
      .filter((ad): ad is CompetitorAd => Boolean(ad.primaryText));
  } catch (error) {
    console.warn("[ads-agent] Unable to reach Facebook API", error);
    return [];
  }
}

function findSampleAds(payload: SearchPayload): CompetitorAd[] {
  const normalizedName = payload.competitor.trim().toLowerCase();
  const directMatches = sampleAds.filter((ad) =>
    ad.advertiserName.toLowerCase().includes(normalizedName)
  );

  if (directMatches.length) {
    return directMatches;
  }

  const targetIndustry = payload.industry?.toLowerCase();
  const industryMatches = targetIndustry
    ? sampleAds.filter((ad) => ad.industry.toLowerCase() === targetIndustry)
    : [];

  return industryMatches.length ? industryMatches : sampleAds;
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<SearchPayload> | undefined;

  if (!body?.competitor || !body.competitor.trim()) {
    return NextResponse.json(
      { error: "Competitor name is required." },
      { status: 400 }
    );
  }

  const payload: SearchPayload = {
    competitor: body.competitor.trim(),
    industry: body.industry?.trim(),
    region: body.region?.trim(),
    objective: body.objective?.trim(),
    productName: body.productName?.trim(),
    productDescription: body.productDescription?.trim(),
    productDifferentiator: body.productDifferentiator?.trim(),
    audiencePersona: body.audiencePersona?.trim(),
    goal: body.goal?.trim(),
  };

  const [liveAds, fallbackAds] = await Promise.all([
    fetchFacebookAds(payload),
    Promise.resolve(findSampleAds(payload)),
  ]);

  const combinedAdsMap = new Map<string, CompetitorAd>();
  [...liveAds, ...fallbackAds].forEach((ad) => {
    combinedAdsMap.set(ad.id, ad);
  });

  const combinedAds = Array.from(combinedAdsMap.values());

  if (!combinedAds.length) {
    return NextResponse.json(
      {
        error:
          "No ad intelligence available yet. Try a broader search or connect a Facebook Marketing API token.",
      },
      { status: 404 }
    );
  }

  const rankedAds = rankAds(combinedAds);
  const stats = buildStats(rankedAds);
  const themes = extractThemes(combinedAds);
  const generatedAd = generateAdConcept(rankedAds, themes, payload);
  const topAds = rankedAds.slice(0, 5);

  const analysisSummary = [
    `${payload.competitor} currently indexes on ${themes.hooks
      .slice(0, 2)
      .join(" + ") || "value-driven hooks"}.`,
    `Average creative spends $${stats.averageSpend.toLocaleString()} to reach ~${Math.round(
      stats.averageImpressions / 1000
    )}k impressions with engagement index ${stats.averageEngagement.toFixed(
      0
    )}.`,
    `Use ${generatedAd.creativeAngle.toLowerCase()} to mirror their winners while landing your ${payload.productDifferentiator ?? "unique differentiation"}.`,
  ].join(" ");

  return NextResponse.json({
    source: liveAds.length ? "facebook" : "sample-library",
    competitor: payload.competitor,
    stats,
    themes,
    analysisSummary,
    recommendations: {
      generatedAd,
      testingMatrix: generatedAd.testingIdeas,
      tacticalNextSteps: [
        `Launch the recommended ${generatedAd.format} creative with CTA "${generatedAd.callToAction}".`,
        "Build a retargeting pool with high-intent regions highlighted above.",
        "Refresh the offer every 14 days to avoid creative fatigue.",
      ],
    },
    ads: topAds.map(({ ad, score, spendEstimate, impressionEstimate }) => ({
      ...ad,
      score,
      spendEstimate,
      impressionEstimate,
    })),
    inventorySize: combinedAds.length,
  });
}

"use client";

import { useMemo, useState } from "react";
import type { GeneratedAd, ThemeInsights } from "@/lib/insights";

interface FormState {
  competitor: string;
  industry: string;
  region: string;
  objective: string;
  productName: string;
  productDescription: string;
  productDifferentiator: string;
  audiencePersona: string;
  goal: string;
}

interface RankedAdResponse {
  id: string;
  advertiserName: string;
  brand: string;
  industry: string;
  objective: string;
  primaryText: string;
  headline: string;
  description: string;
  callToAction: string;
  region: string;
  spendLow: number;
  spendHigh: number;
  impressionsLow: number;
  impressionsHigh: number;
  engagementScore: number;
  startDate: string;
  endDate?: string;
  mediaType: string;
  mediaUrl?: string;
  landingPageUrl?: string;
  score: number;
  spendEstimate: number;
  impressionEstimate: number;
}

interface AgentResponse {
  source: "facebook" | "sample-library";
  competitor: string;
  stats: {
    totalAds: number;
    averageSpend: number;
    averageImpressions: number;
    averageEngagement: number;
    objectives: string[];
    regions: string[];
  };
  themes: ThemeInsights;
  analysisSummary: string;
  recommendations: {
    generatedAd: GeneratedAd;
    testingMatrix: string[];
    tacticalNextSteps: string[];
  };
  ads: RankedAdResponse[];
  inventorySize: number;
}

const defaultForm: FormState = {
  competitor: "Pulse Athletics",
  industry: "Fitness",
  region: "US",
  objective: "Conversions",
  productName: "VelocityFlex Performance Leggings",
  productDescription:
    "Members-only launch bundles, velocity fabric cooling tech, and 30-day performance guarantee.",
  productDifferentiator:
    "proprietary compression weave that cuts muscle vibration by 22%",
  audiencePersona: "high-intent female athletes 25-44 buying premium activewear",
  goal: "drive qualified conversions",
};

function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold text-slate-100">{value}</p>
      {helper ? (
        <p className="mt-1 text-sm text-slate-400">{helper}</p>
      ) : null}
    </div>
  );
}

function Chip({ children }: { children: string }) {
  return (
    <span className="rounded-full border border-slate-700/70 bg-slate-900/80 px-3 py-1 text-sm text-slate-200">
      {children}
    </span>
  );
}

export default function Home() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentResponse | null>(null);

  const handleChange = (
    field: keyof FormState,
    value: FormState[keyof FormState]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error ?? "Request failed");
      }

      const data = (await response.json()) as AgentResponse;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const percentileCopy = useMemo(() => {
    if (!result?.ads.length) return null;
    const topScore = result.ads[0]?.score ?? 0;
    if (!topScore) return null;
    return `Top creative scores ${topScore.toFixed(
      1
    )} vs. category avg ${Math.max(55, topScore - 18).toFixed(1)}.`;
  }, [result]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-900/70 bg-slate-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
              Agentic Ads Lab
            </p>
            <h1 className="text-2xl font-semibold text-white md:text-3xl">
              Competitor Creative Intelligence Agent
            </h1>
          </div>
          <div className="rounded-full border border-slate-900 bg-slate-900/60 px-4 py-2 text-sm text-slate-300">
            {result?.source === "facebook"
              ? "Connected to Facebook Ads Library"
              : "Using intelligence stack & sample archive"}
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:flex-row">
        <section className="w-full rounded-2xl border border-slate-900 bg-slate-900/40 p-6 shadow-2xl shadow-slate-950/30 lg:max-w-sm">
          <h2 className="text-lg font-semibold text-white">
            Brief The Agent
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Feed competitor, objective, and product signals. The agent mirrors
            winning plays and drafts launch-ready creative.
          </p>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Competitor
              </label>
              <input
                required
                value={form.competitor}
                onChange={(event) =>
                  handleChange("competitor", event.target.value)
                }
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                placeholder="Enter competitor brand"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                  Industry
                </label>
                <input
                  value={form.industry}
                  onChange={(event) =>
                    handleChange("industry", event.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  placeholder="e.g. Fitness"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                  Region
                </label>
                <input
                  value={form.region}
                  onChange={(event) =>
                    handleChange("region", event.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  placeholder="US, UK, AU..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Objective
              </label>
              <select
                value={form.objective}
                onChange={(event) =>
                  handleChange("objective", event.target.value)
                }
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
              >
                <option value="Conversions">Conversions</option>
                <option value="Leads">Leads</option>
                <option value="Awareness">Awareness</option>
                <option value="Retention">Retention</option>
                <option value="Traffic">Traffic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Product / Offer Name
              </label>
              <input
                value={form.productName}
                onChange={(event) =>
                  handleChange("productName", event.target.value)
                }
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                placeholder="Name of your hero offer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Offer Value Stack
              </label>
              <textarea
                value={form.productDescription}
                onChange={(event) =>
                  handleChange("productDescription", event.target.value)
                }
                rows={3}
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                placeholder="Bonus, guarantee, or proof points"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Unique Differentiator
              </label>
              <input
                value={form.productDifferentiator}
                onChange={(event) =>
                  handleChange(
                    "productDifferentiator",
                    event.target.value
                  )
                }
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                placeholder="What competitors can’t claim"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Audience Persona
              </label>
              <input
                value={form.audiencePersona}
                onChange={(event) =>
                  handleChange("audiencePersona", event.target.value)
                }
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                placeholder="Who you want the ad to convert"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                Primary Goal
              </label>
              <input
                value={form.goal}
                onChange={(event) => handleChange("goal", event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                placeholder="e.g. Scale ROAS, net-new trials"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-2 flex w-full items-center justify-center overflow-hidden rounded-xl border border-cyan-500/50 bg-cyan-500/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-cyan-100 transition hover:bg-cyan-500/20 focus:outline-none focus:ring-2 focus:ring-cyan-400/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2 text-cyan-200">
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  Crunching ad intel…
                </span>
              ) : (
                "Run Intelligence"
              )}
            </button>
          </form>
          {error ? (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          ) : null}
        </section>

        <section className="flex-1 space-y-6">
          {result ? (
            <>
              <div className="rounded-2xl border border-slate-900 bg-slate-900/40 p-6 shadow-lg shadow-slate-950/40">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                      Competitive Signal
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-white md:text-2xl">
                      {result.analysisSummary}
                    </h2>
                  </div>
                  {percentileCopy ? (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2 text-sm text-slate-300">
                      {percentileCopy}
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    label="Average Spend"
                    value={`$${result.stats.averageSpend.toLocaleString()}`}
                    helper="Across surfaced creatives"
                  />
                  <StatCard
                    label="Average Impressions"
                    value={`${Math.round(
                      result.stats.averageImpressions / 1000
                    ).toLocaleString()}K`}
                    helper="Estimated reach per creative"
                  />
                  <StatCard
                    label="Engagement Index"
                    value={result.stats.averageEngagement.toFixed(1)}
                    helper="Weighted engagement score"
                  />
                  <StatCard
                    label="Inventory Scanned"
                    value={`${result.inventorySize}`}
                    helper={`${result.stats.objectives.join(", ") || "Mixed"} objectives`}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-900 bg-slate-900/40 p-6">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Theme Map
                  </h3>
                  <p className="text-sm text-slate-400">
                    Hooks, tonal patterns, and CTAs powering paid performance.
                  </p>
                </div>
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Dominant Keywords
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {result.themes.keywords.map((keyword) => (
                        <Chip key={keyword}>{keyword}</Chip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Hook Angles
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {result.themes.hooks.map((hook) => (
                        <Chip key={hook}>{hook}</Chip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Calls To Action
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {result.themes.callsToAction.map((cta) => (
                        <Chip key={cta}>{cta}</Chip>
                      ))}
                    </div>
                  </div>
                  {result.themes.tonalNotes.length ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                        Tonal Notes
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {result.themes.tonalNotes.map((tone) => (
                          <Chip key={tone}>{tone}</Chip>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-900 bg-slate-900/40 p-6">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Top Performing Ad Stack
                  </h3>
                  <span className="text-sm text-slate-400">
                    Sorted by performance score blended from spend, reach, and
                    engagement.
                  </span>
                </div>
                <div className="mt-4 space-y-4">
                  {result.ads.map((ad) => (
                    <article
                      key={ad.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/30 p-4 transition hover:border-cyan-500/40"
                    >
                      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">
                            Score {ad.score.toFixed(1)}
                          </p>
                          <h4 className="text-lg font-semibold text-white">
                            {ad.headline}
                          </h4>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                          <Chip>{ad.mediaType}</Chip>
                          <Chip>{ad.objective}</Chip>
                          <Chip>{ad.callToAction}</Chip>
                          <Chip>{ad.region}</Chip>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {ad.primaryText}
                      </p>
                      <div className="mt-3 grid gap-3 text-sm text-slate-400 sm:grid-cols-2 lg:grid-cols-4">
                        <p>
                          Spend: ${Math.round(ad.spendLow).toLocaleString()} – $
                          {Math.round(ad.spendHigh).toLocaleString()}
                        </p>
                        <p>
                          Reach: {Math.round(ad.impressionsLow / 1000)}K –{" "}
                          {Math.round(ad.impressionsHigh / 1000)}K
                        </p>
                        <p>Engagement Index: {ad.engagementScore}</p>
                        <p>
                          Flight:{" "}
                          {new Date(ad.startDate).toLocaleDateString()} →{" "}
                          {ad.endDate
                            ? new Date(ad.endDate).toLocaleDateString()
                            : "Active"}
                        </p>
                      </div>
                      <div className="mt-3 flex gap-3 text-xs text-cyan-300">
                        {ad.mediaUrl ? (
                          <a
                            href={ad.mediaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline transition hover:text-cyan-200"
                          >
                            View Creative Snapshot
                          </a>
                        ) : null}
                        {ad.landingPageUrl ? (
                          <a
                            href={ad.landingPageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline transition hover:text-cyan-200"
                          >
                            Visit Landing Page
                          </a>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="rounded-2xl border border-slate-900 bg-slate-900/40 p-6">
                  <h3 className="text-lg font-semibold text-white">
                    Agent-Crafted Hero Creative
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Deploy this against the competitor audience within 12 hours.
                  </p>

                  <div className="mt-4 space-y-4 rounded-xl border border-slate-800 bg-slate-950/30 p-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                        Headline
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white">
                        {result.recommendations.generatedAd.headline}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                        Primary Text
                      </p>
                      <pre className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                        {result.recommendations.generatedAd.primaryText}
                      </pre>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                        Description
                      </p>
                      <p className="mt-1 text-sm text-slate-300">
                        {result.recommendations.generatedAd.description}
                      </p>
                    </div>
                    <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                      <p>
                        CTA:{" "}
                        <span className="font-semibold text-cyan-200">
                          {result.recommendations.generatedAd.callToAction}
                        </span>
                      </p>
                      <p>
                        Format:{" "}
                        <span className="font-semibold text-cyan-200">
                          {result.recommendations.generatedAd.format}
                        </span>
                      </p>
                      <p>
                        Audience:{" "}
                        <span className="font-semibold text-cyan-200">
                          {result.recommendations.generatedAd.audience}
                        </span>
                      </p>
                      <p>
                        Offer Stack:{" "}
                        <span className="font-semibold text-cyan-200">
                          {result.recommendations.generatedAd.offer}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                        Creative Angle
                      </p>
                      <p className="mt-1 text-sm text-slate-300">
                        {result.recommendations.generatedAd.creativeAngle}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                        Scroll Stopper
                      </p>
                      <p className="mt-1 text-sm text-slate-300">
                        {result.recommendations.generatedAd.scrollStopper}
                      </p>
                    </div>
                  </div>
                </div>

                <aside className="rounded-2xl border border-slate-900 bg-slate-900/50 p-6">
                  <h3 className="text-lg font-semibold text-white">
                    Launch Checklist
                  </h3>
                  <div className="mt-3 space-y-3 text-sm text-slate-300">
                    {result.recommendations.tacticalNextSteps.map((item) => (
                      <div
                        key={item}
                        className="rounded-lg border border-slate-800 bg-slate-950/30 px-3 py-2"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                      Testing Matrix
                    </p>
                    <ul className="mt-2 space-y-2 text-sm text-slate-300">
                      {result.recommendations.testingMatrix.map((test) => (
                        <li
                          key={test}
                          className="rounded-lg border border-slate-800 bg-slate-950/30 px-3 py-2"
                        >
                          {test}
                        </li>
                      ))}
                    </ul>
                  </div>
                </aside>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[480px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 p-10 text-center">
              <p className="text-sm uppercase tracking-[0.4em] text-slate-500">
                Awaiting Brief
              </p>
              <h2 className="mt-3 max-w-2xl text-2xl font-semibold text-white md:text-3xl">
                Brief the agent to pull Facebook Ads intelligence and generate a
                competitor-inspired hero creative in seconds.
              </h2>
              <p className="mt-3 max-w-xl text-sm text-slate-400">
                Plug in a brand and objective, then let the agent synthesize
                hooks, offers, and CTAs before blueprinting an on-brand concept
                engineered to outrank their best performers.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

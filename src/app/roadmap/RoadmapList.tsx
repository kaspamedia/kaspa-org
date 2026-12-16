"use client";

import { useState } from "react";

import ExternalLink from "@/app/components/ExternalLink";

const stages = ["research", "planning", "development", "live"] as const;
type Stage = (typeof stages)[number];
type Filter = "all" | "recent" | Stage;

type Source = {
  label: string;
  url: string;
};

type Update = {
  id: string;
  date?: string;
  summary: string;
  source: Source;
};

type Entry = {
  id: string;
  stage: string;
  title: string;
  summary: string;
  plainLanguage: string;
  technicalContext: { summary: string; sources: readonly Source[] };
  target?: { label: string; source: Source };
  updates: readonly Update[];
};

type RoadmapCopy = {
  filterLabel: string;
  filters: Record<Filter, string>;
  latestUpdate: string;
  plainLanguageHeading: string;
  earlierUpdates: string;
  empty: string;
  target: string;
};

const stageClassNames: Record<Stage, string> = {
  research: "border-subtle bg-[var(--btn-ghost-hover-bg)] text-secondary",
  planning: "border-subtle bg-[var(--btn-ghost-hover-bg)] text-primary",
  development: "border-[#318c81] bg-[#318c81]/10 text-primary",
  live: "border-[#318c81] bg-[#318c81]/20 text-primary",
};

const sourceClassName =
  "text-primary decoration-[var(--text-secondary)] underline underline-offset-4 hover:no-underline";

function isStage(value: string): value is Stage {
  return stages.some((stage) => stage === value);
}

export default function RoadmapList({
  contentLanguage,
  copy,
  entries,
}: {
  contentLanguage: string;
  copy: RoadmapCopy;
  entries: readonly Entry[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const visibleEntries =
    filter === "recent"
      ? entries
          .filter((entry) => entry.updates[0]?.date)
          .sort((first, second) =>
            (second.updates[0]?.date ?? "").localeCompare(
              first.updates[0]?.date ?? "",
            ),
          )
      : entries.filter((entry) => filter === "all" || entry.stage === filter);

  return (
    <>
      <div
        aria-label={copy.filterLabel}
        className="flex flex-wrap gap-2"
        role="group"
      >
        {(["all", ...stages, "recent"] as const).map((stage) => (
          <button
            key={stage}
            type="button"
            aria-pressed={stage === filter}
            onClick={() => setFilter(stage)}
            className={`min-h-11 cursor-pointer rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${stage === filter ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]" : "border-subtle text-secondary hover:text-primary hover:bg-[var(--btn-ghost-hover-bg)]"}`}
          >
            {copy.filters[stage]}
          </button>
        ))}
      </div>
      {visibleEntries.length === 0 ? (
        <p className="text-secondary mt-7 text-sm" role="status">
          {copy.empty}
        </p>
      ) : (
        <ul className="border-subtle mt-6 divide-y divide-[var(--border-subtle)] border-y">
          {visibleEntries.map((entry) => {
            const [latest, ...earlier] = entry.updates;
            return (
              <li key={entry.id} id={entry.id} className="scroll-mt-24">
                <article className="py-6 sm:grid sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-5 sm:py-7">
                  <div className="mb-3 sm:mb-0 sm:pt-0.5">
                    {isStage(entry.stage) ? (
                      <span
                        className={`inline-block max-w-full rounded-md border px-2.5 py-1 text-xs leading-normal font-medium ${stageClassNames[entry.stage]}`}
                      >
                        {copy.filters[entry.stage]}
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <h2 className="text-primary text-xl leading-snug font-medium tracking-[-0.025em]">
                      <a
                        href={`#${entry.id}`}
                        lang={contentLanguage}
                        className="underline-offset-4 hover:underline"
                      >
                        {entry.title}
                      </a>
                    </h2>
                    <p
                      className="text-secondary mt-2 text-[15px] leading-relaxed"
                      lang={contentLanguage}
                    >
                      {entry.summary}
                    </p>
                    {entry.target ? (
                      <p className="text-secondary mt-3 text-sm">
                        <strong className="text-primary font-medium">
                          {copy.target}
                        </strong>{" "}
                        <ExternalLink
                          href={entry.target.source.url}
                          className={sourceClassName}
                          lang={contentLanguage}
                        >
                          {entry.target.label}
                        </ExternalLink>
                      </p>
                    ) : null}
                    {latest ? (
                      <div className="border-subtle mt-4 border-l pl-3.5 text-sm leading-relaxed">
                        <h3 className="text-primary font-medium">
                          {copy.latestUpdate}
                        </h3>
                        <p
                          className="text-secondary mt-1"
                          lang={contentLanguage}
                        >
                          {latest.summary}{" "}
                          <ExternalLink
                            href={latest.source.url}
                            className={sourceClassName}
                          >
                            {latest.source.label}
                          </ExternalLink>
                        </p>
                      </div>
                    ) : null}
                    {earlier.length > 0 ? (
                      <div className="text-secondary mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
                        <span>{copy.earlierUpdates}</span>
                        <ul className="flex flex-wrap gap-x-3 gap-y-1">
                          {earlier.map((update) => (
                            <li key={update.id} lang={contentLanguage}>
                              <ExternalLink
                                href={update.source.url}
                                className={sourceClassName}
                                title={update.summary}
                              >
                                {update.source.label}
                              </ExternalLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <details className="group mt-4 text-sm">
                      <summary className="text-primary flex min-h-11 w-fit max-w-full cursor-pointer list-none items-center gap-3 rounded-md border border-[var(--btn-ghost-border)] bg-[var(--surface)] px-3 py-2.5 font-medium transition-colors group-open:border-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--btn-ghost-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] [&::-webkit-details-marker]:hidden">
                        {copy.plainLanguageHeading}
                        <span
                          aria-hidden="true"
                          className="flex size-5 shrink-0 items-center justify-center text-lg leading-none"
                        >
                          <span className="group-open:hidden">+</span>
                          <span className="hidden group-open:inline">−</span>
                        </span>
                      </summary>
                      <div
                        className="text-secondary mt-3 space-y-2 pb-2 leading-relaxed"
                        lang={contentLanguage}
                      >
                        <p>{entry.plainLanguage}</p>
                        <p>{entry.technicalContext.summary}</p>
                        <ul className="flex flex-wrap gap-x-4 gap-y-1">
                          {entry.technicalContext.sources.map((source) => (
                            <li key={source.url}>
                              <ExternalLink
                                href={source.url}
                                className={sourceClassName}
                              >
                                {source.label}
                              </ExternalLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

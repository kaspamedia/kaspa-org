import { execFileSync } from "node:child_process";

import { defaultLocale, type Locale } from "./locale-registry.ts";
import type { RouteId } from "./manifest.ts";

// Track page-specific data and downloads alongside the translated copy.
const pageData: Partial<Record<RouteId, readonly string[]>> = {
  home: [
    "src/app/components/supply-gadget/emissionConstants.ts",
    "src/app/components/supply-gadget/emissionSubsidyTable.ts",
    "src/app/components/supply-gadget/supplyTimelineData.ts",
  ],
  hodl: [
    "src/app/hodl/content.ts",
    "src/app/hodl/exchanges.ts",
    "src/data/wallets.ts",
  ],
  build: [
    "src/app/build/constants.ts",
    "src/app/build/resources-data",
    "src/i18n/build-example-contract.ts",
  ],
  next: ["src/app/next/roadmap.ts"],
  assets: ["src/app/assets/logos.ts", "public/assets/svg", "public/assets/png"],
};

export function listContentPaths(
  routeId: RouteId,
  locale: Locale,
): readonly string[] {
  // The English wallet copy lives in src/data/wallets.ts.
  const catalogs =
    routeId === "hodl" && locale !== defaultLocale
      ? ["hodl", "wallets"]
      : [routeId];
  return [
    ...catalogs.map((catalog) => `messages/${locale}/${catalog}.json`),
    ...(pageData[routeId] ?? []),
  ];
}

function runGit(...args: string[]): string {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

// Keep the sitemap usable even if history disappears partway through a build.
// Publish a complete set of dates in route order, or omit them all.
export function readLastModifiedDates(
  routes: readonly { routeId: RouteId; locale: Locale }[],
  git = runGit,
): string[] | undefined {
  try {
    // A shallow boundary can make untouched files appear recently changed.
    if (git("rev-parse", "--is-shallow-repository") !== "false")
      return undefined;

    const dates: string[] = [];
    for (const { routeId, locale } of routes) {
      const paths = listContentPaths(routeId, locale);
      const date = git("log", "-1", "--format=%cs", "--", ...paths);
      if (
        !/^\d{4}-\d{2}-\d{2}$/u.test(date) ||
        new Date(date).toISOString().slice(0, 10) !== date
      ) {
        return undefined;
      }
      dates.push(date);
    }
    return dates;
  } catch {
    // Git may be missing, the repository empty, or a commit unreadable.
    return undefined;
  }
}

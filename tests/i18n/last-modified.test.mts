import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import {
  listContentPaths,
  readLastModifiedDates,
} from "../../src/i18n/last-modified.ts";
import { supportedLocaleCodes } from "../../src/i18n/locale-registry.ts";
import { routeIds } from "../../src/i18n/manifest.ts";

test("every file that dates a page exists", () => {
  for (const routeId of routeIds) {
    for (const locale of supportedLocaleCodes) {
      for (const path of listContentPaths(routeId, locale)) {
        assert.ok(existsSync(path), `${path} is missing`);
      }
    }
  }
});

test("page data is tracked only for the relevant routes and locales", () => {
  for (const [routeId, path] of [
    ["build", "src/i18n/build-example-contract.ts"],
    ["home", "src/app/components/supply-gadget/emissionConstants.ts"],
    ["home", "src/app/components/supply-gadget/emissionSubsidyTable.ts"],
    ["home", "src/app/components/supply-gadget/supplyTimelineData.ts"],
    ["assets", "public/assets/png"],
    ["assets", "public/assets/svg"],
    ["hodl", "src/app/hodl/content.ts"],
    ["hodl", "src/data/wallets.ts"],
  ] as const) {
    for (const locale of supportedLocaleCodes) {
      assert.deepEqual(
        routeIds.filter((id) => listContentPaths(id, locale).includes(path)),
        [routeId],
        path,
      );
    }
  }
  assert.ok(
    listContentPaths("hodl", "fr").includes("messages/fr/wallets.json"),
  );
  assert.ok(
    !listContentPaths("hodl", "en").includes("messages/en/wallets.json"),
  );
});

const routes = [
  { routeId: "next", locale: "en" },
  { routeId: "next", locale: "fr" },
] as const;

test("dates follow route order and use each translation's own history", () => {
  const calls: string[][] = [];
  const dates = readLastModifiedDates(routes, (...args) => {
    calls.push(args);
    if (args[0] === "rev-parse") return "false";
    return args.includes("messages/fr/next.json") ? "2026-12-22" : "2026-12-20";
  });

  assert.deepEqual(dates, ["2026-12-20", "2026-12-22"]);
  assert.deepEqual(calls.at(-1), [
    "log",
    "-1",
    "--format=%cs",
    "--",
    "messages/fr/next.json",
    "src/app/next/roadmap.ts",
  ]);
});

test("missing Git or a shallow clone produces no dates", () => {
  const shallow = readLastModifiedDates(routes, (command) =>
    command === "rev-parse" ? "true" : "2026-12-22",
  );
  const missing = readLastModifiedDates(routes, () => {
    throw new Error("not a git repository");
  });
  assert.equal(shallow, undefined);
  assert.equal(missing, undefined);
});

test("an empty repository or a later git log failure cannot break the sitemap", () => {
  for (const failAt of [1, 2]) {
    let lookups = 0;
    const dates = readLastModifiedDates(routes, (command) => {
      if (command === "rev-parse") return "false";
      if (++lookups === failAt) throw new Error("unreadable history");
      return "2026-12-22";
    });
    assert.equal(lookups, failAt);
    assert.equal(dates, undefined);
  }
});

test("missing or invalid dates discard the whole set", () => {
  for (const invalid of ["", "unknown", "2026-02-30", "2026-13-01"]) {
    const dates = readLastModifiedDates(routes, (...args) => {
      if (args[0] === "rev-parse") return "false";
      return args.includes("messages/fr/next.json") ? invalid : "2026-12-22";
    });
    assert.equal(dates, undefined);
  }
});

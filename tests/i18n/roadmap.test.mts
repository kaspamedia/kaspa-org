import assert from "node:assert/strict";
import test from "node:test";

import roadmap from "../../src/data/roadmap.json" with { type: "json" };
import { routeManifest } from "../../src/i18n/manifest.ts";

test("roadmap updates have stable IDs and primary-source links", () => {
  assert.equal(routeManifest.roadmap.pathname, "/roadmap");
  assert.equal(roadmap.schemaVersion, 1);
  const ids = new Set<string>();
  for (const entry of roadmap.entries) {
    assert.match(entry.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    assert.ok(!ids.has(entry.id), entry.id);
    ids.add(entry.id);
    assert.ok(
      ["research", "planning", "development", "live"].includes(entry.stage),
      entry.id,
    );
    assert.ok(entry.summary.trim(), entry.id);
    assert.ok(entry.plainLanguage.trim(), entry.id);
    assert.ok(entry.technicalContext.summary.trim(), entry.id);
    assert.ok(entry.technicalContext.sources.length > 0, entry.id);
    for (const source of entry.technicalContext.sources) {
      assert.ok(source.label.trim(), entry.id);
      assert.equal(new URL(source.url).protocol, "https:", entry.id);
    }
    assert.ok(entry.updates.length > 0, entry.id);
    assert.equal(
      new Set(entry.updates.map((update) => update.id)).size,
      entry.updates.length,
      entry.id,
    );

    let lastDate: string | undefined;
    for (const update of entry.updates) {
      assert.ok(update.summary.trim(), update.id);
      assert.ok(update.source.label.trim(), update.id);
      assert.equal(new URL(update.source.url).protocol, "https:", update.id);
      if (!update.date) continue;
      assert.match(update.date, /^\d{4}-\d{2}-\d{2}$/u);
      assert.equal(
        new Date(update.date).toISOString().slice(0, 10),
        update.date,
      );
      assert.ok(!lastDate || lastDate >= update.date, update.id);
      lastDate = update.date;
    }

    if (entry.target) {
      assert.ok(entry.target.label.trim(), entry.id);
      assert.equal(entry.target.source.kind, "announcement", entry.id);
      assert.equal(
        new URL(entry.target.source.url).protocol,
        "https:",
        entry.id,
      );
    }
  }
});

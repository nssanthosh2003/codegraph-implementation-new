---
name: codegraph
description: Look up where a symbol lives, who calls it, what it does, and how a page or API flow works end to end, using the local Graphify graph plus LLM behavior summaries. Use before searching or editing unfamiliar code, or to assess the impact of a change.
---

# Codegraph lookup

`graphify-out/graph.json` maps structure (calls, imports, inheritance). `graphify-out/semantic.json`, if present, adds per-file behavior summaries and per-page flows written by an LLM. Summaries can be wrong or stale, so confirm against the returned source.

## Commands (run from the repo root)

- `node scripts/codegraph/query-graph.mjs find <text>` finds symbols or files by name.
- `node scripts/codegraph/query-graph.mjs explain <label-or-id> [--lines=40]` shows behavior, callers, callees, imports, and source.
- `node scripts/codegraph/query-graph.mjs flow [entry-path-text]` shows the end-to-end flow for a page, route, or layout.

## Workflow

1. For "how does X work", run `flow` first, then `explain` on the files it names.
2. For "what breaks if I change X", read Incoming links from `explain`.
3. Open the listed files for full behavior before editing.
4. If results look stale, compare `built_at_commit` in `graph.json` with `git rev-parse HEAD`, then re-run `scripts/codegraph/build-codegraph.ps1` and `scripts/codegraph/enrich-graph.mjs --flows`.

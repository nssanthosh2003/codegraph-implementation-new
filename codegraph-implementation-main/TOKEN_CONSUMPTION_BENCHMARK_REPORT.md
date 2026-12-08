# Codegraph Token Consumption Benchmark

Generated: 2026-12-08T09:44:39.129434+00:00

All approaches used the same explicit `benchmark-inputs.json` set containing 10 files and 37,303 source characters.

## Results

| Approach | Files | Prompt tokens | Completion tokens | Total tokens | Graph nodes | Graph edges |
|---|---:|---:|---:|---:|---:|---:|
| Graphify AST + dependency graph | 10 | 8,852 | 3,385 | 12,237 | 52 | 84 |
| ts-morph detailed AST | 10 | 9,292 | 4,397 | 13,689 | 154 | 154 |
| Direct code | 10 | 8,852 | 3,547 | 12,399 | 10 | 0 |
| CodeGraphContext | 10 | 94,760 | 2,867 | 97,627 | 10 | 0 |

Graphify and ts-morph counts are structural manifest slices. Direct-code and CodeGraphContext outputs contain semantic file-summary nodes and intentionally have no dependency edges.

## Approach Comparison

### Graphify

Graphify uses a Python and tree-sitter engine to extract an AST-based dependency graph before LLM enrichment. It supports cached incremental graph updates and supplies the canonical enterprise synchronization pipeline.

**Advantages:** Produces a compact structural graph, captures cross-file relationships, supports incremental updates, and uses fewer tokens than the context-heavy approach.

**Disadvantages:** Requires a Python virtual environment and Graphify dependencies. Its structural output and enrichment introduce more setup and processing than sending source code directly.

**Best suited for:** Architecture analysis, dependency traversal, impact analysis, and continuously synchronized code knowledge graphs.

### ts-morph

The ts-morph approach independently parses TypeScript through the TypeScript compiler AST. It creates a detailed symbol-level graph and does not consume Graphify output.

**Advantages:** Provides rich TypeScript-specific symbol information, detailed function and type relationships, and deterministic AST extraction.

**Disadvantages:** Produces a larger graph, has higher processing and completion-token costs, requires Node.js dependencies, and is limited mainly to TypeScript and JavaScript projects.

**Best suited for:** Detailed TypeScript symbol inspection, compiler-aware analysis, and comparisons requiring fine-grained AST data.

### Direct Code

Direct-code sends selected source files directly to the LLM without first constructing a structural dependency graph. Its output contains one semantic summary node per file.

**Advantages:** Has the simplest pipeline, low setup overhead, and competitive token consumption for isolated file summarization.

**Disadvantages:** Does not model dependency edges or cross-file architecture, so impact analysis and graph traversal are limited.

**Best suited for:** File-level explanation, small code samples, and tasks where structural relationships are not required.

### CodeGraphContext

CodeGraphContext sends each source file together with curated `.context.md` architectural documentation. It produces semantic file summaries rather than an AST dependency graph.

**Advantages:** Supplies broad domain and architectural background that may not be explicit in an individual source file and can improve business-context interpretation.

**Disadvantages:** Has substantially higher prompt-token usage because context is repeatedly attached, depends on context documents remaining accurate, and does not produce structural dependency edges.

**Best suited for:** Business-aware explanations and repositories with useful, actively maintained architectural context documentation.

### Summary

| Approach | Primary input | Structural graph | Main strength | Main trade-off |
|---|---|---|---|---|
| Graphify | Tree-sitter AST plus source | Yes | Compact dependency and incremental graph | Python tooling and pipeline complexity |
| ts-morph | TypeScript compiler AST | Yes | Detailed TypeScript symbols | Larger graph and TypeScript focus |
| Direct-code | Raw source | No | Simplicity and low overhead | No dependency relationships |
| CodeGraphContext | Raw source plus context documents | No | Rich business context | Very high prompt-token overhead |

## Graphify Synchronization Test

A reversible exported symbol was added to `src/app/[locale]/Refund/constantvalues.ts`, Graphify was updated, the canonical graph was regenerated, and the source was restored.

- Structural graph change: +1 node and +1 link
- Canonical delta: 1 added, 1 removed, 2 updated nodes
- Edge delta: 1 added, 1 removed
- Live source and graph restored to baseline: yes

Generated artifacts are under each approach's output directory as `benchmark-graph.json`. Graphify synchronization evidence is under `graphify-out/enterprise/sync-test/`.

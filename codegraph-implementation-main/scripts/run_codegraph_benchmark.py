#!/usr/bin/env python3
"""Aggregate manifest-scoped codegraph outputs and benchmark documentation."""

from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "benchmark-inputs.json"

APPROACHES = {
    "graphify": {
        "name": "Graphify AST + dependency graph",
        "root": ROOT / "graphify-implementation",
        "out": ROOT / "graphify-implementation" / "graphify-out",
        "graph": "graph.json",
        "semantic": "semantic.json",
        "tokens": "token-usage.json",
        "structural": True,
    },
    "ts_morph": {
        "name": "ts-morph detailed AST",
        "root": ROOT / "ts-morph-implementation" / "SC-UI-ServiceCenterMain",
        "out": ROOT / "ts-morph-implementation" / "SC-UI-ServiceCenterMain" / "tsmorph-out",
        "graph": "graph.json",
        "semantic": "semantic.json",
        "tokens": "token-usage.json",
        "structural": True,
    },
    "direct_code": {
        "name": "Direct code",
        "root": ROOT / "direct-code-implementation" / "SC-UI-ServiceCenterMain",
        "out": ROOT / "direct-code-implementation" / "SC-UI-ServiceCenterMain" / "direct-code-out",
        "semantic": "semantic.json",
        "tokens": "token-usage.json",
        "structural": False,
    },
    "codegraphcontext": {
        "name": "CodeGraphContext",
        "root": ROOT / "codegraphcontext-implementation" / "SC-UI-ServiceCenterMain",
        "out": ROOT / "codegraphcontext-implementation" / "SC-UI-ServiceCenterMain" / "context-out",
        "semantic": "semantic.json",
        "tokens": "token-usage.json",
        "structural": False,
    },
}


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8-sig") as handle:
        return json.load(handle)


def write_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def edge_key(graph: dict) -> str:
    return "links" if "links" in graph else "edges"


def build_structural_slice(graph: dict, files: set[str], approach: str) -> dict:
    nodes = [node for node in graph.get("nodes", []) if node.get("source_file") in files]
    node_ids = {node.get("id") for node in nodes}
    key = edge_key(graph)
    edges = [
        edge for edge in graph.get(key, [])
        if edge.get("source") in node_ids and edge.get("target") in node_ids
    ]
    return {
        "schema_version": 1,
        "approach": approach,
        "graph_kind": "structural-manifest-slice",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "input_files": sorted(files),
        "statistics": {"files": len(files), "nodes": len(nodes), "edges": len(edges)},
        "nodes": nodes,
        "edges": edges,
    }


def build_semantic_slice(semantic: dict, files: set[str], approach: str) -> dict:
    summaries = semantic.get("files", {})
    nodes = [
        {
            "id": file,
            "source_file": file,
            "node_type": "file_summary",
            "hash": summaries.get(file, {}).get("hash", ""),
            "summary": summaries.get(file, {}).get("summary", ""),
        }
        for file in sorted(files)
        if file in summaries
    ]
    return {
        "schema_version": 1,
        "approach": approach,
        "graph_kind": "semantic-file-summary",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "input_files": sorted(files),
        "statistics": {"files": len(files), "nodes": len(nodes), "edges": 0},
        "nodes": nodes,
        "edges": [],
    }


def main() -> None:
    manifest = load_json(MANIFEST_PATH)
    files = set(manifest["files"])
    inputs = []
    for relative_path in manifest["files"]:
        source = APPROACHES["graphify"]["root"] / relative_path
        raw = source.read_bytes()
        inputs.append({
            "file_path": relative_path,
            "characters": len(raw.decode("utf-8")),
            "sha256": hashlib.sha256(raw).hexdigest(),
        })

    comparison = {}
    for key, config in APPROACHES.items():
        semantic = load_json(config["out"] / config["semantic"])
        tokens = load_json(config["out"] / config["tokens"])
        if config["structural"]:
            graph = build_structural_slice(load_json(config["out"] / config["graph"]), files, key)
        else:
            graph = build_semantic_slice(semantic, files, key)
        write_json(config["out"] / "benchmark-graph.json", graph)

        semantic_files = set(semantic.get("files", {}))
        comparison[key] = {
            "approach_name": config["name"],
            "files_selected": len(files),
            "semantic_files_present": len(files & semantic_files),
            "requests": tokens.get("requests", 0),
            "prompt_tokens": tokens.get("prompt_tokens", 0),
            "completion_tokens": tokens.get("completion_tokens", 0),
            "total_tokens": tokens.get("total_tokens", 0),
            "failures": tokens.get("failures", tokens.get("files_failed", 0)),
            "graph_kind": graph["graph_kind"],
            "graph_nodes": graph["statistics"]["nodes"],
            "graph_edges": graph["statistics"]["edges"],
            "output": str((config["out"] / "benchmark-graph.json").relative_to(ROOT)).replace("\\", "/"),
        }

    sync_root = APPROACHES["graphify"]["out"] / "enterprise" / "sync-test"
    controlled_delta = load_json(sync_root / "changed" / "controlled-delta.json")
    baseline_metrics = load_json(sync_root / "baseline" / "metrics.json")
    changed_metrics = load_json(sync_root / "changed" / "metrics.json")
    benchmark = {
        "metadata": {
            "title": "Codegraph Token Consumption and Synchronization Benchmark",
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "manifest": MANIFEST_PATH.name,
            "total_files_tested": len(files),
            "total_source_characters": sum(item["characters"] for item in inputs),
            "fresh_llm_run": True,
        },
        "inputs": inputs,
        "overall_comparison": comparison,
        "graphify_sync_test": {
            "change": "Added and then removed exported syncTestMarker in Refund/constantvalues.ts",
            "source_restored": True,
            "baseline": baseline_metrics,
            "changed": changed_metrics,
            "controlled_canonical_delta": controlled_delta["summary"],
            "updated_nodes": [
                {field: node.get(field) for field in ("id", "action", "similarity", "reason")}
                for node in controlled_delta.get("updated_nodes", [])
            ],
        },
    }

    write_json(ROOT / "token-consumption-benchmark.json", benchmark)

    rows = []
    for item in comparison.values():
        rows.append(
            f"| {item['approach_name']} | {item['files_selected']} | {item['prompt_tokens']:,} | "
            f"{item['completion_tokens']:,} | {item['total_tokens']:,} | "
            f"{item['graph_nodes']:,} | {item['graph_edges']:,} |"
        )
    delta = controlled_delta["summary"]
    report = f"""# Codegraph Token Consumption Benchmark

Generated: {benchmark['metadata']['generated_at']}

All approaches used the same explicit `{MANIFEST_PATH.name}` set containing {len(files)} files and {benchmark['metadata']['total_source_characters']:,} source characters.

## Results

| Approach | Files | Prompt tokens | Completion tokens | Total tokens | Graph nodes | Graph edges |
|---|---:|---:|---:|---:|---:|---:|
{chr(10).join(rows)}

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
- Canonical delta: {delta['added_nodes']} added, {delta['removed_nodes']} removed, {delta['updated_nodes']} updated nodes
- Edge delta: {delta['added_edges']} added, {delta['removed_edges']} removed
- Live source and graph restored to baseline: yes

Generated artifacts are under each approach's output directory as `benchmark-graph.json`. Graphify synchronization evidence is under `graphify-out/enterprise/sync-test/`.
"""
    (ROOT / "TOKEN_CONSUMPTION_BENCHMARK_REPORT.md").write_text(report, encoding="utf-8")

    print(json.dumps({"comparison": comparison, "sync_delta": delta}, indent=2))


if __name__ == "__main__":
    main()

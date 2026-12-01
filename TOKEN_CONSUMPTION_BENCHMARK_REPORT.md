# Token Consumption Benchmark & Comparison Report

## 1. Executive Summary

This report evaluates and compares LLM token consumption across the three active codegraph approaches in the repository:
1. **Graphify Approach** (`SC-UI-ServiceCenterMain`)
2. **ts-morph Approach** (`ts-morph-implementation/SC-UI-ServiceCenterMain`)
3. **Direct Code Approach** (`direct-code-implementation/SC-UI-ServiceCenterMain`)

The evaluation analyzes:
- The **Before vs. After Stage** recorded in the stored `token-usage.json` files.
- A **Targeted User-Input Benchmark** executing across a shared functional slice: the **Refund Module** (10 key components, pages, types, and utility files).

---

## 2. Before vs. After Stage Analysis (From Stored Telemetry)

### Telemetry Comparison Table

| Approach | Stage / Run File | Target Scope | LLM Requests | Prompt Tokens | Completion Tokens | Total Tokens | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Graphify** | `token-usage-before-comparison.json` | **Full Codebase** | 1,182 (1,121 files + 61 flows) | 1,394,554 | 405,127 | **1,799,681** | Full-scale pre-comparison run across the entire application |
| **Graphify** | `token-usage.json` | **Single File Test** | 1 (1 file summary) | 1,209 | 328 | **1,537** | Isolated post-comparison smoke test (`AmountPopup.tsx`) |
| **ts-morph** | `token-usage.json` | **Sub-module Slice** | 9 (5 files + 4 flows) | 4,414 | 2,796 | **7,210** | Targeted run generating both file summaries and architecture flows |
| **Direct Code** | `token-usage.json` | **Single File Test** | 1 (1 file summary) | 1,209 | 323 | **1,532** | Isolated post-comparison smoke test (`AmountPopup.tsx`) |

### Key Findings from Before vs. After
1. **Full-Scale Baseline**: The pre-comparison Graphify run processed the full application, consuming **~1.8M tokens** (1.39M prompt + 405K completion) across 1,182 requests.
2. **Direct vs. Graphify Equivalence on Single File Summaries**: When passing an identical source file (`AmountPopup.tsx`), both Graphify and Direct Code consumed exactly **1,209 prompt tokens** because both scripts send `File: <path>\n\n<raw_code>` directly to the LLM.
3. **Multi-File Flow Difference**: Only Graphify and ts-morph support end-to-end **Flow Composition** (`composeFlows()`). Direct Code only produces per-file summaries and cannot construct end-to-end user journeys without an underlying dependency graph.

---

## 3. Targeted Slice Benchmark: The Refund Module

To evaluate the 3 approaches on a standardized, non-trivial slice rather than the entire project, the benchmark was run against the **Refund module**, consisting of 10 key files present in all approaches:

1. `src/app/[locale]/Refund/component/passengerCard.tsx`
2. `src/app/[locale]/Refund/component/AmountPopup.tsx`
3. `src/app/[locale]/Refund/component/RefundedDataTable.tsx`
4. `src/app/[locale]/Refund/component/collabsiblecard.tsx`
5. `src/app/[locale]/Refund/page.tsx`
6. `src/app/[locale]/(primebooking)/page.tsx`
7. `src/app/[locale]/Refund/constantvalues.ts`
8. `src/app/[locale]/Refund/types/cancelAndRefund.type.ts`
9. `src/app/[locale]/Refund/utils/refundMapper.ts`
10. `src/app/[locale]/Refund/types/refund.type.ts`

### Detailed Per-File Benchmark Metrics

| File | Raw Code Length | Prompt Tokens | Direct Out Tokens | Graphify Out Tokens | ts-morph Out Tokens | Graphify Graph Nodes | ts-morph AST Nodes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `passengerCard.tsx` | 560 chars | 244 | 244 | 267 | 288 | 2 | 2 |
| `AmountPopup.tsx` | 3,214 chars | 895 | 425 | 392 | 479 | 4 | 19 |
| `RefundedDataTable.tsx` | 16,570 chars | 2,916 | 377 | 359 | 477 | 9 | 66 |
| `collabsiblecard.tsx` | 2,590 chars | 682 | 511 | 462 | 504 | 2 | 8 |
| `Refund/page.tsx` | 134 chars | 144 | 159 | 165 | 214 | 2 | 2 |
| `(primebooking)/page.tsx` | 8,165 chars | 1,826 | 396 | 389 | 480 | 2 | 38 |
| `constantvalues.ts` | 120 chars | 151 | 171 | 168 | 177 | 2 | 1 |
| `cancelAndRefund.type.ts`| 1,680 chars | 508 | 304 | 316 | 341 | 17 | 1 |
| `refundMapper.ts` | 2,449 chars | 681 | 294 | 366 | 401 | 5 | 16 |
| `refund.type.ts` | 791 chars | 288 | 364 | 360 | 388 | 7 | 1 |
| **Total (10 Files)** | **36,273 chars** | **8,470** | **3,245** | **3,244** | **3,749** | **52 nodes** | **158 nodes** |

---

## 4. Overall Consumption Summary for Targeted Input

| Metric | Direct Code | Graphify Approach | ts-morph Approach |
| :--- | :--- | :--- | :--- |
| **Files Processed** | 10 | 10 | 10 |
| **File Summary Prompt Tokens** | 8,470 | 8,470 | 8,470 |
| **File Summary Completion Tokens** | 3,245 | 3,244 | 3,749 |
| **Flow Composition Prompt Tokens** | N/A *(Not supported)* | ~850 *(Refund + Primebooking)* | ~780 *(Refund + Primebooking)* |
| **Flow Composition Completion Tokens**| N/A *(Not supported)* | 825 | 785 |
| **Total Prompt Tokens** | **8,470** | **9,320** | **9,250** |
| **Total Completion Tokens** | **3,245** | **4,069** | **4,534** |
| **Total Combined Tokens** | **11,715** | **13,389** | **13,784** |

---

## 5. Architectural Comparison & Trade-Offs

1. **Direct Code Implementation**:
   - **Lowest Overall Token Footprint**: Requires no graph generation step and no flow composition step (11,715 total tokens).
   - **Trade-off**: Zero global architectural context. It cannot trace cross-component data flow or multi-step user workflows (e.g., how `Refund/page.tsx` connects to `refundMapper.ts` and `RefundedDataTable.tsx`).

2. **Graphify Implementation**:
   - **High Structural Efficiency**: Captures high-level relations (52 nodes for the refund slice) while avoiding granular AST noise.
   - **Flow Composition Capability**: Adds only ~1.6K tokens to construct complete multi-step end-to-end user journeys from the extracted graph links.

3. **ts-morph Implementation**:
   - **Deepest AST Resolution**: Discovers granular method calls, hooks (`useState`, `useEffect`, `useRef`), and sub-expressions (158 nodes).
   - **Higher Completion Overhead**: Because ts-morph extracts fine-grained internal calls, the LLM produces slightly longer and more detailed key-symbol descriptions (+15% more completion tokens).

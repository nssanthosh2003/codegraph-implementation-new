// Phase 13: RAG Optimization
// Builds graph-first RAG embeddings for Nodes, Flows, and Business Capabilities
// and supports hybrid graph retrieval + neighborhood expansion.

import { NODE_TYPES } from './canonical-schema.mjs'
import { embedText, cosineSimilarity, semanticTextFromMetadata } from './semantic-hash.mjs'
import { extractSubgraph } from './agent-context.mjs'

export function buildRagIndex(graph) {
  const indexableTypes = new Set([
    NODE_TYPES.PAGE,
    NODE_TYPES.COMPONENT,
    NODE_TYPES.HOOK,
    NODE_TYPES.STORE,
    NODE_TYPES.API_ENDPOINT,
    NODE_TYPES.SERVICE,
    NODE_TYPES.FLOW,
    NODE_TYPES.BUSINESS_CAPABILITY
  ])

  const entries = []
  for (const node of graph.nodes ?? []) {
    if (!indexableTypes.has(node.type)) continue
    const text = [node.id, node.type, node.metadata?.name ?? '', node.metadata?.title ?? '', semanticTextFromMetadata(node.metadata)]
      .filter(Boolean)
      .join(' ')
    entries.push({
      id: node.id,
      type: node.type,
      file_path: node.file_path,
      summary: node.metadata?.summary ?? node.metadata?.overview ?? node.metadata?.name ?? '',
      embedding: embedText(text)
    })
  }

  return {
    generated_at: new Date().toISOString(),
    total_entries: entries.length,
    entries
  }
}

export function hybridGraphRetrieve(graph, ragIndex, query, { topK = 5, expandDepth = 1 } = {}) {
  const qVec = embedText(query)
  const scored = (ragIndex.entries ?? [])
    .map(e => ({ ...e, score: cosineSimilarity(qVec, e.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)

  const subgraph = extractSubgraph(graph, scored.map(s => s.id), expandDepth)
  return { query, top_matches: scored.map(({ embedding, ...rest }) => rest), subgraph }
}

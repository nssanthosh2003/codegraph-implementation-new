// Phase 6: Semantic Hash Framework
// Two-layer change detection: Layer 1 (SHA256) + Layer 2 (Semantic Hash & Cosine Similarity).

import { sha256 } from './canonical-schema.mjs'

// Deterministic lightweight embedding vector (64-dim bag-of-trigrams) for zero-dependency similarity
export function embedText(text, dims = 64) {
  const vec = new Array(dims).fill(0)
  const clean = (text ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
  for (let i = 0; i < clean.length - 2; i++) {
    const tri = clean.slice(i, i + 3)
    let h = 0
    for (let j = 0; j < 3; j++) h = (h * 31 + tri.charCodeAt(j)) >>> 0
    vec[h % dims] += 1
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1
  return vec.map(v => Number((v / norm).toFixed(6)))
}

export function cosineSimilarity(a, b) {
  if (!a?.length || !b?.length || a.length !== b.length) return 0
  let dot = 0
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i]
  return Math.max(0, Math.min(1, dot))
}

export function semanticTextFromMetadata(meta = {}) {
  return [
    meta.summary ?? '',
    meta.business_function ?? '',
    ...(meta.responsibilities ?? []),
    ...(meta.inputs ?? []),
    ...(meta.outputs_and_side_effects ?? []),
    ...(meta.key_symbols ?? []).map(s => `${s.name} ${s.does}`)
  ].join(' ').trim()
}

export function classifyChange(prevNode, nextNode) {
  if (!prevNode) return { action: 'GRAPH_DELTA_UPDATE', similarity: 0, reason: 'new_node' }

  // Layer 1: SHA256 exact match
  if (prevNode.sha256 && nextNode.sha256 && prevNode.sha256 === nextNode.sha256) {
    return { action: 'IGNORE', similarity: 1.0, reason: 'sha256_unchanged' }
  }

  // Layer 2: Semantic Hash + Embedding Similarity
  if (prevNode.semantic_hash && nextNode.semantic_hash && prevNode.semantic_hash === nextNode.semantic_hash) {
    return { action: 'IGNORE', similarity: 1.0, reason: 'semantic_hash_unchanged' }
  }

  const sim = cosineSimilarity(
    embedText(semanticTextFromMetadata(prevNode.metadata)),
    embedText(semanticTextFromMetadata(nextNode.metadata))
  )

  if (sim >= 0.98) return { action: 'IGNORE', similarity: sim, reason: 'similarity_98_100' }
  if (sim >= 0.90) return { action: 'METADATA_UPDATE_ONLY', similarity: sim, reason: 'similarity_90_98' }
  if (sim >= 0.75) return { action: 'NODE_UPDATE', similarity: sim, reason: 'similarity_75_90' }
  return { action: 'GRAPH_DELTA_UPDATE', similarity: sim, reason: 'similarity_below_75' }
}

// Phase 1: Canonical Graph Model
// Defines standardized node types, edge types, and factory helpers.

import { createHash } from 'node:crypto'

export const NODE_TYPES = Object.freeze({
  PAGE: 'PAGE',
  COMPONENT: 'COMPONENT',
  HOOK: 'HOOK',
  STORE: 'STORE',
  API_ENDPOINT: 'API_ENDPOINT',
  SERVICE: 'SERVICE',
  DATA_MODEL: 'DATA_MODEL',
  BUSINESS_CAPABILITY: 'BUSINESS_CAPABILITY',
  FLOW: 'FLOW',
  DATABASE: 'DATABASE',
  QUEUE: 'QUEUE',
  EXTERNAL_SERVICE: 'EXTERNAL_SERVICE'
})

export const EDGE_TYPES = Object.freeze({
  USES: 'USES',
  CONTAINS: 'CONTAINS',
  CALLS_API: 'CALLS_API',
  READS_STATE: 'READS_STATE',
  WRITES_STATE: 'WRITES_STATE',
  USES_MODEL: 'USES_MODEL',
  RETURNS_MODEL: 'RETURNS_MODEL',
  PARTICIPATES_IN_FLOW: 'PARTICIPATES_IN_FLOW',
  DEPENDS_ON: 'DEPENDS_ON',
  IMPORTS: 'IMPORTS',
  PUBLISHES: 'PUBLISHES',
  CONSUMES: 'CONSUMES',
  STORES: 'STORES'
})

export function sha256(text) {
  return createHash('sha256').update(text ?? '').digest('hex')
}

export function createNode({
  id,
  type,
  file_path = '',
  sha256: fileSha = '',
  semantic_hash = '',
  last_updated = new Date().toISOString(),
  metadata = {}
}) {
  if (!Object.values(NODE_TYPES).includes(type)) {
    throw new Error(`Invalid canonical node type: ${type}`)
  }
  return {
    id,
    type,
    file_path,
    sha256: fileSha,
    semantic_hash,
    last_updated,
    metadata
  }
}

export function createEdge({
  source,
  target,
  relationship,
  confidence = 1.0,
  source_type = 'graphify'
}) {
  if (!Object.values(EDGE_TYPES).includes(relationship)) {
    throw new Error(`Invalid canonical edge relationship: ${relationship}`)
  }
  return {
    source,
    target,
    relationship,
    confidence,
    source_type
  }
}

export function createCanonicalGraph(version = '1.0.0') {
  return {
    schema_version: version,
    generated_at: new Date().toISOString(),
    nodes: [],
    edges: []
  }
}

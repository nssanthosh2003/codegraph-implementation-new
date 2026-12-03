// Phase 4: State Store Mapping
// Detects Zustand, Redux, Context Providers, and Global Stores.
// Creates STORE nodes and READS_STATE / WRITES_STATE edges.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { NODE_TYPES, EDGE_TYPES, createNode, createEdge, sha256 } from './canonical-schema.mjs'

export function mapStateStores({ root, nodesMap, edgesMap }) {
  const addNode = node => {
    if (!nodesMap.has(node.id)) nodesMap.set(node.id, node)
  }
  const addEdge = edge => {
    const key = `${edge.source}::${edge.relationship}::${edge.target}`
    if (!edgesMap.has(key)) edgesMap.set(key, edge)
  }

  const stores = new Map()

  // 1. Identify STORE nodes
  for (const node of [...nodesMap.values()]) {
    if (!node.file_path) continue
    const abs = join(root, node.file_path)
    if (!existsSync(abs)) continue
    const code = readFileSync(abs, 'utf8')

    let storeKind = null
    if (/create\s*[<(].*zustand|from\s+['"]zustand['"]/.test(code)) storeKind = 'Zustand'
    else if (/createSlice|configureStore|from\s+['"]@reduxjs\/toolkit['"]/.test(code)) storeKind = 'Redux'
    else if (/createContext\s*[<(]/.test(code)) storeKind = 'ReactContext'
    else if (/\/stores?\//i.test(node.file_path) || /Store\.ts$/.test(node.file_path)) storeKind = 'GlobalStore'

    if (storeKind) {
      const storeId = `store:${node.file_path}`
      addNode(createNode({
        id: storeId,
        type: NODE_TYPES.STORE,
        file_path: node.file_path,
        sha256: sha256(code),
        semantic_hash: node.semantic_hash,
        metadata: { store_kind: storeKind }
      }))
      stores.set(node.file_path, storeId)
    }
  }

  // 2. Map Component/Hook -> READS_STATE / WRITES_STATE -> Store
  for (const node of [...nodesMap.values()]) {
    if (!node.file_path) continue
    if (node.type !== NODE_TYPES.COMPONENT && node.type !== NODE_TYPES.HOOK && node.type !== NODE_TYPES.PAGE) continue
    const abs = join(root, node.file_path)
    if (!existsSync(abs)) continue
    const code = readFileSync(abs, 'utf8')

    const usesStore = /use[A-Z]\w*Store|useSelector|useDispatch|useContext/.test(code)
    if (!usesStore) continue

    const targetStoreId = [...stores.values()][0] ?? 'store:global'
    if (!nodesMap.has(targetStoreId)) {
      addNode(createNode({
        id: targetStoreId,
        type: NODE_TYPES.STORE,
        metadata: { store_kind: 'GlobalStore', inferred: true }
      }))
    }

    const isWrite = /set[A-Z]\w*\(|dispatch\(|update[A-Z]\w*\(/.test(code)
    addEdge(createEdge({
      source: node.id,
      target: targetStoreId,
      relationship: EDGE_TYPES.READS_STATE,
      confidence: 0.85,
      source_type: 'store-mapping'
    }))

    if (isWrite) {
      addEdge(createEdge({
        source: node.id,
        target: targetStoreId,
        relationship: EDGE_TYPES.WRITES_STATE,
        confidence: 0.85,
        source_type: 'store-mapping'
      }))
    }
  }
}

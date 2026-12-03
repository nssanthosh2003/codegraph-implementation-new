// Phase 3: Framework-Aware Endpoint Discovery
// Supports Next.js (route.ts, GET/POST/PUT/DELETE), ASP.NET (ApiController, Http*), Spring Boot (RestController, *Mapping).

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { NODE_TYPES, EDGE_TYPES, createNode, createEdge, sha256 } from './canonical-schema.mjs'

export function discoverEndpoints({ root, nodesMap, edgesMap }) {
  const addNode = node => {
    if (!nodesMap.has(node.id)) nodesMap.set(node.id, node)
  }
  const addEdge = edge => {
    const key = `${edge.source}::${edge.relationship}::${edge.target}`
    if (!edgesMap.has(key)) edgesMap.set(key, edge)
  }

  const endpointByRoute = new Map()

  for (const node of [...nodesMap.values()]) {
    if (!node.file_path) continue
    const abs = join(root, node.file_path)
    if (!existsSync(abs)) continue
    const code = readFileSync(abs, 'utf8')

    // 1. Next.js App Router: route.ts
    if (/\/api\/.+\/route\.ts$/.test(node.file_path)) {
      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].filter(m =>
        new RegExp(`export\\s+(async\\s+)?function\\s+${m}\\b`).test(code)
      )
      const routePath = node.file_path.replace(/^src\/app/, '').replace(/\/route\.ts$/, '')
      const epId = `api:${routePath}`
      addNode(createNode({
        id: epId,
        type: NODE_TYPES.API_ENDPOINT,
        file_path: node.file_path,
        sha256: sha256(code),
        semantic_hash: node.semantic_hash,
        metadata: { framework: 'Next.js', route: routePath, methods }
      }))
      endpointByRoute.set(routePath, epId)
      addEdge(createEdge({
        source: node.id,
        target: epId,
        relationship: EDGE_TYPES.CONTAINS,
        confidence: 1.0,
        source_type: 'endpoint-discovery'
      }))
    }

    // 2. ASP.NET Core: [ApiController] + [HttpGet/Post/Put/Delete]
    if (/\[ApiController\]/.test(code)) {
      const methods = ['HttpGet', 'HttpPost', 'HttpPut', 'HttpDelete'].filter(m => code.includes(`[${m}`))
      const epId = `api:aspnet:${node.file_path}`
      addNode(createNode({
        id: epId,
        type: NODE_TYPES.API_ENDPOINT,
        file_path: node.file_path,
        sha256: sha256(code),
        metadata: { framework: 'ASP.NET', methods }
      }))
    }

    // 3. Spring Boot: @RestController + @GetMapping/@PostMapping/@PutMapping/@DeleteMapping
    if (/@RestController/.test(code)) {
      const methods = ['GetMapping', 'PostMapping', 'PutMapping', 'DeleteMapping'].filter(m => code.includes(`@${m}`))
      const epId = `api:spring:${node.file_path}`
      addNode(createNode({
        id: epId,
        type: NODE_TYPES.API_ENDPOINT,
        file_path: node.file_path,
        sha256: sha256(code),
        metadata: { framework: 'Spring Boot', methods }
      }))
    }

    // 4. Detect Component/Hook/Service -> CALLS_API -> Endpoint
    const apiCallMatches = code.matchAll(/['"`](\/api\/[a-zA-Z0-9_/\-[\]]+)['"`]/g)
    for (const m of apiCallMatches) {
      const route = m[1]
      const epId = endpointByRoute.get(route) ?? `api:${route}`
      if (!nodesMap.has(epId)) {
        addNode(createNode({
          id: epId,
          type: NODE_TYPES.API_ENDPOINT,
          metadata: { framework: 'Next.js', route, inferred: true }
        }))
      }
      addEdge(createEdge({
        source: node.id,
        target: epId,
        relationship: EDGE_TYPES.CALLS_API,
        confidence: 0.9,
        source_type: 'endpoint-discovery'
      }))
    }
  }
}

// Phase 15: Dependency Evidence Engine
// Attaches concrete source-code evidence (file, import/call/hook/model, line) to every edge.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

function findLine(lines, pattern) {
  for (let i = 0; i < lines.length; i++) {
    if (pattern.test(lines[i])) return { line: i + 1, snippet: lines[i].trim() }
  }
  return null
}

export function attachDependencyEvidence({ root, graph }) {
  const nodesById = new Map((graph.nodes ?? []).map(n => [n.id, n]))
  const fileCache = new Map()

  const getLines = filePath => {
    if (!filePath) return []
    if (fileCache.has(filePath)) return fileCache.get(filePath)
    const abs = join(root, filePath)
    const lines = existsSync(abs) ? readFileSync(abs, 'utf8').split(/\r?\n/) : []
    fileCache.set(filePath, lines)
    return lines
  }

  const enrichedEdges = (graph.edges ?? []).map(edge => {
    const srcNode = nodesById.get(edge.source)
    const tgtNode = nodesById.get(edge.target)
    const srcFile = srcNode?.file_path ?? edge.source
    const lines = getLines(srcFile)
    const targetName = (tgtNode?.metadata?.name ?? edge.target.split('/').pop() ?? '').replace(/\.(tsx?|ts)$/, '')

    let evidence = { file: srcFile, type: edge.source_type ?? 'graphify', line: 1 }

    if (lines.length > 0 && targetName) {
      const importHit = findLine(lines, new RegExp(`import\\s+.*${targetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
      const callHit = findLine(lines, new RegExp(`\\b${targetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`))
      if (importHit) {
        evidence = { file: srcFile, import: importHit.snippet, line: importHit.line }
      } else if (callHit) {
        evidence = { file: srcFile, reference: callHit.snippet, line: callHit.line }
      }
    }

    return { ...edge, evidence }
  })

  return { ...graph, edges: enrichedEdges }
}

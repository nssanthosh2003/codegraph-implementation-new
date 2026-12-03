// Phase 19: Security Knowledge Graph
// Adds Security Nodes (Auth Service, Token, Secret, Payment Data, PII, Session, Database)
// and Security Relationships (AUTHENTICATES, AUTHORIZES, SANITIZES, VALIDATES, TAINT_FLOW, ACCESSES_SECRET).

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const SECURITY_NODES = [
  { id: 'sec:auth-service', type: 'AUTH_SERVICE', label: 'Auth Service' },
  { id: 'sec:token', type: 'TOKEN', label: 'Token' },
  { id: 'sec:secret', type: 'SECRET', label: 'Secret' },
  { id: 'sec:payment-data', type: 'PAYMENT_DATA', label: 'Payment Data' },
  { id: 'sec:pii', type: 'PII', label: 'PII' },
  { id: 'sec:session', type: 'SESSION', label: 'Session' },
  { id: 'sec:database', type: 'DATABASE', label: 'Database' }
]

export function buildSecurityGraph({ root, graph }) {
  const nodes = [...SECURITY_NODES]
  const edges = []

  const rules = [
    { regex: /useSession|getSession|next-auth|signin|auth/i, target: 'sec:auth-service', rel: 'AUTHENTICATES' },
    { regex: /permission|role|rbac|authorize/i, target: 'sec:session', rel: 'AUTHORIZES' },
    { regex: /sanitize|escape|encodeURIComponent/i, target: 'sec:pii', rel: 'SANITIZES' },
    { regex: /validate|zod|schema|yup/i, target: 'sec:payment-data', rel: 'VALIDATES' },
    { regex: /process\.env\.|apiKey|secret|token/i, target: 'sec:secret', rel: 'ACCESSES_SECRET' },
    { regex: /dangerouslySetInnerHTML|innerHTML|eval\(/i, target: 'sec:token', rel: 'TAINT_FLOW' }
  ]

  for (const node of graph.nodes ?? []) {
    if (!node.file_path) continue
    const abs = join(root, node.file_path)
    if (!existsSync(abs)) continue
    const code = readFileSync(abs, 'utf8')

    for (const r of rules) {
      if (r.regex.test(code)) {
        edges.push({
          source: node.id,
          target: r.target,
          relationship: r.rel,
          file_path: node.file_path
        })
      }
    }
  }

  return {
    generated_at: new Date().toISOString(),
    security_nodes: nodes,
    security_edges: edges
  }
}

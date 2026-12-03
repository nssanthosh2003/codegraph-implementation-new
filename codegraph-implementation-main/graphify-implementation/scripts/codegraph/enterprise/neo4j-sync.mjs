// Phase 9: Neo4j Integration
// Generates idempotent MERGE Cypher statements with versioning & commit tracking,
// and optionally executes them against Neo4j HTTP Transactional Cypher API.

export function generateNeo4jCypher(delta, { commitId = 'HEAD', graphVersion = '1.0.0' } = {}) {
  const statements = []
  const ts = new Date().toISOString()

  statements.push(
    `MERGE (v:GraphVersion { version: "${graphVersion}", commit_id: "${commitId}" }) ` +
    `SET v.timestamp = "${ts}";`
  )

  const nodesToUpsert = [
    ...(delta.added_nodes ?? []),
    ...(delta.updated_nodes ?? []).map(u => u.node)
  ]

  for (const n of nodesToUpsert) {
    const label = n.type.replace(/[^A-Za-z0-9_]/g, '')
    const props = JSON.stringify({
      id: n.id,
      type: n.type,
      file_path: n.file_path ?? '',
      sha256: n.sha256 ?? '',
      semantic_hash: n.semantic_hash ?? '',
      last_updated: n.last_updated ?? ts,
      commit_id: commitId,
      graph_version: graphVersion,
      summary: n.metadata?.summary ?? ''
    })
    statements.push(`MERGE (n:${label} { id: ${JSON.stringify(n.id)} }) SET n += ${props};`)
  }

  for (const n of delta.removed_nodes ?? []) {
    statements.push(`MATCH (n { id: ${JSON.stringify(n.id)} }) DETACH DELETE n;`)
  }

  for (const e of delta.added_edges ?? []) {
    const rel = e.relationship.replace(/[^A-Za-z0-9_]/g, '')
    statements.push(
      `MATCH (a { id: ${JSON.stringify(e.source)} }), (b { id: ${JSON.stringify(e.target)} }) ` +
      `MERGE (a)-[r:${rel}]->(b) ` +
      `SET r.confidence = ${e.confidence}, r.source_type = ${JSON.stringify(e.source_type)}, r.commit_id = ${JSON.stringify(commitId)};`
    )
  }

  for (const e of delta.removed_edges ?? []) {
    const rel = e.relationship.replace(/[^A-Za-z0-9_]/g, '')
    statements.push(
      `MATCH (a { id: ${JSON.stringify(e.source)} })-[r:${rel}]->(b { id: ${JSON.stringify(e.target)} }) DELETE r;`
    )
  }

  return statements.join('\n')
}

export async function pushToNeo4j(cypherText, { uri, user, password } = {}) {
  const url = uri ?? process.env.NEO4J_HTTP_URI
  const usr = user ?? process.env.NEO4J_USER
  const pwd = password ?? process.env.NEO4J_PASSWORD

  if (!url || !usr || !pwd) {
    return { executed: false, reason: 'NEO4J_HTTP_URI/USER/PASSWORD not configured; Cypher file generated.' }
  }

  const auth = Buffer.from(`${usr}:${pwd}`).toString('base64')
  const statements = cypherText.split('\n').filter(Boolean).map(statement => ({ statement }))
  const res = await fetch(`${url.replace(/\/+$/, '')}/db/neo4j/tx/commit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
    body: JSON.stringify({ statements })
  })

  if (!res.ok) throw new Error(`Neo4j HTTP error ${res.status}: ${await res.text()}`)
  return { executed: true, response: await res.json() }
}

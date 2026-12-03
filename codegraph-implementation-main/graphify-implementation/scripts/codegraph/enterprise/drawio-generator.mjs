// Phase 12: Draw.io Generation
// Generates Draw.io XML directly from canonical graph nodes and relationships.

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const STYLE_BY_TYPE = {
  PAGE: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',
  COMPONENT: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;',
  API_ENDPOINT: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#ffe6cc;strokeColor=#d79b00;',
  STORE: 'shape=cylinder3;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;',
  DATA_MODEL: 'rounded=0;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;',
  FLOW: 'rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;',
  BUSINESS_CAPABILITY: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;'
}

export function generateDrawioXml(graph, { diagramName = 'Architecture', filterTypes = null, maxNodes = 40 } = {}) {
  const nodes = (graph.nodes ?? [])
    .filter(n => !filterTypes || filterTypes.includes(n.type))
    .slice(0, maxNodes)
  const nodeIds = new Set(nodes.map(n => n.id))
  const edges = (graph.edges ?? []).filter(e => nodeIds.has(e.source) && nodeIds.has(e.target))

  const cellIdByNode = new Map()
  let nextId = 2
  const cells = []

  nodes.forEach((n, idx) => {
    const cid = String(nextId++)
    cellIdByNode.set(n.id, cid)
    const x = 40 + (idx % 5) * 240
    const y = 40 + Math.floor(idx / 5) * 120
    const label = n.id.split('/').pop()
    const style = STYLE_BY_TYPE[n.type] ?? 'rounded=1;whiteSpace=wrap;html=1;'
    cells.push(
      `        <mxCell id="${cid}" value="${esc(label)} (${esc(n.type)})" style="${style}" vertex="1" parent="1">\n` +
      `          <mxGeometry x="${x}" y="${y}" width="200" height="60" as="geometry" />\n` +
      `        </mxCell>`
    )
  })

  for (const e of edges) {
    const src = cellIdByNode.get(e.source)
    const tgt = cellIdByNode.get(e.target)
    if (!src || !tgt) continue
    const eid = String(nextId++)
    cells.push(
      `        <mxCell id="${eid}" value="${esc(e.relationship)}" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;" edge="1" parent="1" source="${src}" target="${tgt}">\n` +
      `          <mxGeometry relative="1" as="geometry" />\n` +
      `        </mxCell>`
    )
  }

  return (
    `<mxfile host="app.diagrams.net" modified="${new Date().toISOString()}" agent="GraphifyEnterprise">\n` +
    `  <diagram name="${esc(diagramName)}">\n` +
    `    <mxGraphModel dx="1422" dy="794" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="1200">\n` +
    `      <root>\n` +
    `        <mxCell id="0" />\n` +
    `        <mxCell id="1" parent="0" />\n` +
    `${cells.join('\n')}\n` +
    `      </root>\n` +
    `    </mxGraphModel>\n` +
    `  </diagram>\n` +
    `</mxfile>\n`
  )
}

import { globalStyle, style } from "@vanilla-extract/css";

export const header = style({
    display: 'flex',
    justifyContent: 'space-between'
});

export const headerText = style({
    display: 'flex',
    gap: '8px'
})

export const traceId = style({
    margin: '4px 0'
})

export const errorHeader = style({
    fontWeight: 600
});


export const tableContainer = style({
  maxHeight: '300px',
  width: '100%',
  overflowY: 'auto',
  scrollbarWidth: 'none',
  marginBottom: '6px'
})

export const table = style({
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '2px',
  fontSize: '12px',
  tableLayout: 'fixed'
})

globalStyle(`${table} thead th`, {
  position: 'sticky',
  top: 0,
  zIndex: 1,
})

globalStyle(`${table} th`, {
  textAlign: 'left',
  padding: '8px 2px',
  backgroundColor: '#f3f4f6',
  borderBottom: '2px solid #e5e7eb',
  fontWeight: 600,
  color: '#374151',
})

globalStyle(`${table} td`, {
  padding: '8px 2px',
  color: '#374151',
  verticalAlign: 'top',
  wordBreak: 'break-word',
})

globalStyle(`${table} tr`, {
  borderBottom: '1px solid #e5e7eb',
})
globalStyle(`${table} tbody`, {
})

globalStyle(`${table} tbody tr:hover`, {
  backgroundColor: '#f9fafb',
})

globalStyle(`${table} th:nth-child(1),
${table} td:nth-child(1)`, {
  width: '40%',
})


globalStyle(`${table} th:nth-child(2),
${table} td:nth-child(2)`, {
  width: '25%',
})

globalStyle(`${table} th:nth-child(3),
${table} td:nth-child(3)`, {
  width: '35%',
})

export const info = style({
    marginTop: '10px',
    fontSize: '10px',
    opacity: 80,
})
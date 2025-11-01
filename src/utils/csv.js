export function exportToCsv(filename, rows, columns) {
  // rows: array of objects; columns: [{ key, label, map? }]
  const header = columns.map((c) => escapeCsv(c.label ?? c.key)).join(',')
  const lines = rows.map((row) => {
    return columns
      .map((c) => {
        const v = c.map ? c.map(row) : row[c.key]
        return escapeCsv(v)
      })
      .join(',')
  })
  const csv = [header, ...lines].join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function escapeCsv(value) {
  if (value === undefined || value === null) return ''
  const s = String(value)
  if (/[",\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"'
  }
  return s
}

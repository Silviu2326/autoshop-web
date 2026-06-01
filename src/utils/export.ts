export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  filename: string,
  headers?: Record<string, string>
) {
  if (!data.length) return

  const columns = headers || Object.keys(data[0]).reduce((acc, key) => {
    acc[key] = key
    return acc
  }, {} as Record<string, string>)

  const headerRow = Object.values(columns).join(',')
  const rows = data.map((row) =>
    Object.keys(columns).map((key) => {
      const val = row[key]
      if (val === null || val === undefined) return ''
      const str = String(val).replace(/"/g, '""')
      return str.includes(',') || str.includes('\n') || str.includes('"') ? `"${str}"` : str
    }).join(',')
  )

  const csv = [headerRow, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${filename}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

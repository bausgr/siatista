export type DumpTable = 'categories' | 'monuments' | 'images'
export type DumpRow = Record<string, string | number | null>

const ESCAPES: Record<string, string> = { n: '\n', r: '\r', t: '\t', 0: '\0' }
// A quoted string (group 1), a bare token (group 2) or punctuation (group 3)
const TOKEN = /\s*(?:'((?:[^'\\]|\\[\s\S]|'')*)'|([^\s,();']+)|([,();]))/y

export function parseDump(sql: string, table: DumpTable): DumpRow[] {
  const rows: DumpRow[] = []
  const header = new RegExp(`INSERT INTO \`${table}\` \\(([^)]*)\\) VALUES`, 'g')
  for (let match = header.exec(sql); match; match = header.exec(sql)) {
    const columns = match[1]!.split(',').map(c => c.trim().replace(/`/g, ''))
    TOKEN.lastIndex = header.lastIndex
    let values: (string | number | null)[] = []
    for (;;) {
      const token = TOKEN.exec(sql)
      if (!token) throw new Error(`Unreadable data in table ${table}`)
      const [, quoted, bare, punct] = token
      if (quoted !== undefined) {
        values.push(quoted.replace(/\\([\s\S])|''/g, (_, c: string | undefined) => c === undefined ? '\'' : ESCAPES[c] ?? c))
      }
      else if (bare !== undefined) {
        values.push(bare === 'NULL' ? null : Number(bare))
      }
      else if (punct === '(') {
        values = []
      }
      else if (punct === ')') {
        if (values.length !== columns.length) throw new Error(`Column count mismatch in table ${table}`)
        rows.push(Object.fromEntries(columns.map((c, i) => [c, values[i]!])))
      }
      else if (punct === ';') {
        break
      }
    }
    header.lastIndex = TOKEN.lastIndex
  }
  if (rows.length === 0) throw new Error(`No rows found for table ${table}`)
  return rows
}

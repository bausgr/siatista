import { describe, expect, it } from 'vitest'
import { parseDump } from '../../scripts/import/parseDump'

const sql = [
  "CREATE TABLE `monuments` (\n  `mon_id` int(3) NOT NULL\n);",
  "INSERT INTO `monuments` (`mon_id`, `name_en`) VALUES\n(1, 'O\\'Brien'),\n(2, 'd''Aghios');",
  "INSERT INTO `images` (`img_id`) VALUES\n(9);",
  "INSERT INTO `monuments` (`mon_id`, `name_en`) VALUES\n(3, 'a, b);\\r\\n'),\n(4, NULL);",
].join('\n\n')

describe('parseDump', () => {
  it('reads quoted, escaped and NULL values across INSERT blocks', () => {
    const rows = parseDump(sql, 'monuments')
    expect(rows.map(r => r.name_en)).toEqual(["O'Brien", "d'Aghios", 'a, b);\r\n', null])
    expect(rows.map(r => r.mon_id)).toEqual([1, 2, 3, 4])
  })
  it('fails loudly on a table with no rows', () => {
    expect(() => parseDump(sql, 'categories')).toThrow('categories')
  })
})

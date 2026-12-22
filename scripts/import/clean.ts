export function cleanText(value: string | null): string {
  return (value ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    // Two legacy spellings to repair; any other spaced dash separates phrases.
    .replace(/Patrona - Tati/g, 'Patrona-Tati')
    .replace(/Moment - aufnahmen/g, 'Momentaufnahmen')
    .replace(/ - /g, ' – ')
    .trim()
}

export function altText(caption: string | null, monumentName: string): string {
  return cleanText(caption) || monumentName
}

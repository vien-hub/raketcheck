/** "Pipe repair, leak , ,Pipe repair" -> ["Pipe repair", "leak"] (max 10 items, 40 characters each, no duplicates). */
export function parseSubServices(raw: string): string[] {
  const seen = new Set<string>()
  for (const part of raw.split(',')) {
    const s = part.trim().replace(/\s+/g, ' ').slice(0, 40)
    if (s) seen.add(s)
  }
  return [...seen].slice(0, 10)
}

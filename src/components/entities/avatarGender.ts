export function isFemaleSurname(name: string): boolean {
  const match = name
    .trim()
    .split(/\s+/)
    .find((word) => /(ov|ev)a?$/i.test(word))
  return match ? /(ov|ev)a$/i.test(match) : false
}

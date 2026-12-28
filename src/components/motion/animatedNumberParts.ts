export type NumberPart =
  { kind: "digit"; key: string; digit: number } | { kind: "symbol"; key: string; text: string }

export const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

export function splitNumberParts(value: number, digits: number): NumberPart[] {
  const fixed = value.toFixed(digits)
  const negative = fixed.startsWith("-")
  const unsigned = negative ? fixed.slice(1) : fixed
  const [integerPart = "0", fractionPart] = unsigned.split(".")
  const parts: NumberPart[] = []

  if (negative) {
    parts.push({ kind: "symbol", key: "sign", text: "-" })
  }

  for (let i = 0; i < integerPart.length; i += 1) {
    const place = integerPart.length - 1 - i
    parts.push({ kind: "digit", key: `i${place}`, digit: Number(integerPart[i]) })
  }

  if (fractionPart !== undefined) {
    parts.push({ kind: "symbol", key: "dot", text: "." })
    for (let i = 0; i < fractionPart.length; i += 1) {
      parts.push({ kind: "digit", key: `f${i}`, digit: Number(fractionPart[i]) })
    }
  }

  return parts
}

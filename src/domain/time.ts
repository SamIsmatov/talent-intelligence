import { snapshot } from "@/data"
import { parseUtc } from "@/lib/format"

export const SNAPSHOT_TIME: number = parseUtc(snapshot.generatedAt)

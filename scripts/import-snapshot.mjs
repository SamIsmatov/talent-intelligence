// Splits a dashboard snapshot (.html with #embedded-data, or .json) into public/data/*.json.
// Usage: npm run data:import -- <file>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"

const source = process.argv[2]
if (!source) throw new Error("Usage: npm run data:import -- <file.html|file.json>")

const text = readFileSync(source, "utf8")
const embedded = /<script[^>]*id="embedded-data"[^>]*>([\s\S]*?)<\/script>/.exec(text)
const { snapshot, demo } = JSON.parse(embedded ? embedded[1] : text)
const { skills, kpis, runs, students, assessments, criteria, gates, sources, ...meta } = snapshot

const outDir = new URL("../public/data/", import.meta.url)
mkdirSync(outDir, { recursive: true })
const files = { meta, skills, kpis, runs, students, assessments, criteria, gates, sources, demo }
for (const [name, value] of Object.entries(files)) {
  writeFileSync(new URL(`${name}.json`, outDir), JSON.stringify(value, null, 2) + "\n")
}
console.log(`Imported ${students.length} students and ${runs.length} runs.`)

// Enforces the [auto] rules in docs/DESIGN_RULES.md and docs/ARCHITECTURE.md.
// Usage: node scripts/check-rules.mjs [path-prefix ...]
import { readdirSync, readFileSync } from "node:fs"
import { basename, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const SRC = fileURLToPath(new URL("../src", import.meta.url))
const LAYERS = ["types", "lib", "data", "domain", "config", "store", "components", "features", "app"]
const only = process.argv.slice(2).map((p) => p.replaceAll("\\", "/").replace(/^src\//, ""))

const files = readdirSync(SRC, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && /\.(tsx?|css)$/.test(e.name))
  .map((e) => relative(SRC, join(e.parentPath, e.name)).replaceAll("\\", "/"))
  .filter((f) => !f.startsWith("components/ui/") && f !== "hooks/use-mobile.ts" && f !== "lib/utils.ts")
  .filter((f) => !only.length || only.some((p) => f.startsWith(p)))

const RAW_COLOUR = /#[0-9a-fA-F]{3,8}\b(?![-\w])|\b(?:rgba?|hsla?|oklch|oklab)\(/
const PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|divide|accent|shadow)-(?:white|black|(?:slate|gray|zinc|stone|red|orange|amber|yellow|lime|green|emerald|cyan|sky|blue|indigo|violet|fuchsia|pink|rose|neutral|teal|purple)-\d{2,3})\b/
const ARBITRARY = /(?<![\w&-])(?!(?:grid-cols|grid-rows|auto-cols)-)[a-z]+(?:-[a-z]+)*-\[[^\]]+\]/
const BORDER =
  /(?<![\w-])(?:\S*:)?(?:border(?!-(?:spacing|separate|collapse))(?:-[\w\[\]()./-]+)?|divide-[\w-]+|ring-1|outline-1)(?=[\s"'`])/
const HEAVY = /\bfont-(?:bold|extrabold|black)\b/
const FEATURE_STYLE =
  /(?<=["'`\s:])-?(?:text-(?!left|right|center|start|end|wrap|nowrap|balance|pretty|ellipsis)|font-|bg-|border|rounded|shadow|ring|p[xytrbles]?-|m[xytrbles]?-(?!auto)|leading-|tracking-|italic|uppercase|opacity-|fill-|stroke-)[\w/.-]*/
const FEATURE_UI = new Set(["button", "input", "separator"])
// On screen before the data is there, see src/app/startup.ts.
const START_UP = new Set([
  "main.tsx",
  "app/App.tsx",
  "app/router.ts",
  "components/layout/AppShell.tsx",
  "components/layout/AppSidebar.tsx",
  "components/layout/SidebarSectionItem.tsx",
  "components/layout/PageHeader.tsx",
  "components/skeletons/PageSkeleton.tsx",
])
const GAPS = new Set(["0", "1", "1.5", "2", "3", "4", "6"])
const COMPONENT =
  /^(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Z]\w*)|^(?:export\s+)?const\s+([A-Z][a-z]\w*)\s*(?::[^=]+)?=\s*(?:memo|forwardRef|\(|<|function)/gm

const problems = []
for (const file of files) {
  const text = readFileSync(join(SRC, file), "utf8")
  const lines = text.split("\n")
  const layer = file.split("/")[0]
  const isFeature = layer === "features"
  const report = (line, message) => problems.push(`src/${file}:${line}  ${message}`)

  lines.forEach((line, i) => {
    const n = i + 1
    if (file !== "styles/tokens.css" && RAW_COLOUR.test(line))
      report(n, "raw colour, use a token from styles/tokens.css")
    if (file.endsWith(".css")) return
    if (PALETTE.test(line)) report(n, "Tailwind palette colour, use a tone or token class")
    if (/["'`]/.test(line) && !/^\s*(?:import|\/\/|\*)/.test(line) && BORDER.test(line))
      report(n, "border: separate with space or a fill")
    if (HEAVY.test(line)) report(n, "font weight over 600")
    const isClassLine = /class|cn\(|["'`]/.test(line) && !/^\s*import/.test(line)
    if (isClassLine && ARBITRARY.test(line)) report(n, `arbitrary value ${ARBITRARY.exec(line)[0]}`)
    if (/^export default/.test(line)) report(n, "default export")
    if (/\bany\b(?=\s*[;,)\]>=|])/.test(line) && /:\s*any\b|<any>|as any/.test(line)) report(n, "any")

    if (isFeature && file.endsWith(".tsx")) {
      if (/fit:grid-rows-\[(?:auto_|[^\]]*_auto[_\]])/.test(line) && !/minmax\(0,1fr\)/.test(line)) {
        report(n, "an `auto` row next to a minmax row can squash its card, use max-content")
      }
      if (/\bstyle=\{/.test(line)) report(n, "inline style in a feature")
      if (/<(?:table|details|svg)\b/.test(line)) report(n, "raw table/details/svg in a feature")
    }

    for (const [gap, size] of line.matchAll(/(?<![\w-])(?:gap|space)(?:-[xy])?-(\d[\d.]*)/g)) {
      if (!GAPS.has(size)) report(n, `${gap} is not on the spacing scale (1, 1.5, 2, 3, 4, 6)`)
    }
    if (/(?<![\w-])text-[4-9]xl\b/.test(line)) report(n, "text size over text-3xl")

    const target = /(?:from|import)\s+["']([^"']+)["']/.exec(line)?.[1]
    if (!target) return
    if (target.startsWith("../..")) report(n, "use @/ instead of ../..")
    if (/recharts/.test(target) && !file.startsWith("components/charts/"))
      report(n, "Recharts outside components/charts")
    if (/^(?:@\/domain|@\/store\/(?:usePageFilters|useViewStore))/.test(target) && START_UP.has(file))
      report(n, "runs before the data is loaded, import it lazily")
    const targetLayer = /^@\/([\w-]+)/.exec(target)?.[1]
    const [from, to] = [LAYERS.indexOf(layer), LAYERS.indexOf(targetLayer)]
    if (!file.includes(".test.") && from >= 0 && to > from)
      report(n, `${layer} may not import ${targetLayer}`)
    if (isFeature) {
      const feature = /^@\/features\/([\w-]+)/.exec(target)?.[1]
      if (feature && feature !== file.split("/")[1]) report(n, "a feature may not import another feature")
      const ui = /^@\/components\/ui\/([\w-]+)/.exec(target)?.[1]
      if (ui && !FEATURE_UI.has(ui)) report(n, `ui/${ui} in a feature, use the shared component`)
    }
  })

  if (isFeature && file.endsWith(".tsx")) {
    // Whole attribute, so class lists spread over several lines are covered too.
    for (const m of text.matchAll(/[cC]lassName=(?:"([^"]*)"|\{((?:[^{}]|\{[^{}]*\})*)\})/g)) {
      const hit = FEATURE_STYLE.exec(` ${m[1] ?? m[2]}`)
      if (hit)
        report(text.slice(0, m.index).split("\n").length, `styling class "${hit[0].trim()}" in a feature`)
    }
  }

  if (!file.endsWith(".tsx") || file === "main.tsx" || file.includes(".test.")) continue
  const names = [...text.matchAll(COMPONENT)].map((m) => m[1] ?? m[2])
  if (names.length !== 1) report(1, `${names.length} components in one file (${names.join(", ") || "none"})`)
  else if (names[0] !== basename(file, ".tsx")) report(1, `component ${names[0]} must be in ${names[0]}.tsx`)
  if (lines.length > 151) report(1, `${lines.length} lines, limit is 150`)
}

// The no-border rule also covers the shadcn files.
for (const name of readdirSync(join(SRC, "components/ui"))) {
  const lines = readFileSync(join(SRC, "components/ui", name), "utf8").split("\n")
  lines.forEach((line, i) => {
    if (/["'`]/.test(line) && !/^\s*import/.test(line) && BORDER.test(line)) {
      problems.push(`src/components/ui/${name}:${i + 1}  border: separate with space or a fill`)
    }
  })
}

if (problems.length) {
  console.error(problems.join("\n") + `\n\n${problems.length} rule violation(s) in ${files.length} files.`)
  process.exit(1)
}
console.log(`Rules OK: ${files.length} files.`)

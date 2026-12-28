/// <reference types="node" />
import { readFile } from "node:fs/promises"
import { loadSnapshot } from "./index"

// Tests read the same files from disk.
await loadSnapshot(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")))

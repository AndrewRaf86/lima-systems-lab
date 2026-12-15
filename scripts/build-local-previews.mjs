// Refresh the three local previews from site config.
// scripts/build-site.mjs clears dist, so never invoke it here.
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
await import('../editorial/build.mjs')
await import('../inteligente/build.mjs')
await import('../directo/build.mjs')


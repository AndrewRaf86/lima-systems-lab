// Production build: Version 05 (Editorial Simple) as the site root in dist/, indexable, with sitemap.
// This clears dist, so do not run it while a local preview server serves dist/.
// For a local, noindex build somewhere else use
// LIMA_OUT=<folder> node v5-simple/build.mjs
// Rollback: the previous site (Lima Inteligente) is still in inteligente/; see docs/V5-REFINEMENT.md.
import {rm} from 'node:fs/promises'
await rm('dist',{recursive:true,force:true})
process.env.LIMA_OUT='dist'
process.env.LIMA_PUBLISH='1'
await import('../v5-simple/build.mjs')
console.log('Build complete: Version 05 Editorial Simple (production, indexable) written to dist/.')

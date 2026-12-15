// Production build: Lima Inteligente as the site root in dist/, indexable, with sitemap.
// This clears dist, so do not run it while the local preview servers serve dist/inteligente,
// dist/editorial or dist/directo. For a local, noindex build somewhere else use
// LIMA_OUT=<folder> node inteligente/build.mjs
import {rm} from 'node:fs/promises'
await rm('dist',{recursive:true,force:true})
process.env.LIMA_OUT='dist'
process.env.LIMA_PUBLISH='1'
await import('../inteligente/build.mjs')
console.log('Build complete: Lima Inteligente (production, indexable) written to dist/.')

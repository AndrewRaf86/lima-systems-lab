// Production build: Lima Systems website (indexable) into dist/, with sitemap. Vercel preview deployments build noindex.
// This clears dist, so do not run it while a local preview server serves dist/.
// For a local, noindex build somewhere else use
// LIMA_OUT=<folder> node v5-simple/build.mjs
// Rollback: the previous site (Lima Inteligente) is still in inteligente/; see docs/V5-REFINEMENT.md.
import {rm} from 'node:fs/promises'
await rm('dist',{recursive:true,force:true})
process.env.LIMA_OUT='dist'
process.env.LIMA_PUBLISH = process.env.VERCEL_ENV === 'preview' ? '0' : '1'
await import('../v5-simple/build.mjs')
console.log('Build complete: Lima Systems website written to dist/ (indexable only outside Vercel previews).')

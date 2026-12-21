// Renders public/og.png from the page's own hero. node scripts/og.mjs <url>
import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
await p.goto(process.argv[2] ?? 'http://localhost:4317/', { waitUntil: 'networkidle' })
await p.addStyleTag({ content: '.hero-cue { display: none } .hero h1 { font-size: 7.4rem }' })
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: 'public/og.png' })
await b.close()

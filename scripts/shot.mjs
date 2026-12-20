import { chromium } from 'playwright'
const [,, url, out, w = '1400', h = '900', full = '1'] = process.argv
const b = await chromium.launch({ args: ['--mute-audio'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
await p.goto(url); await p.waitForTimeout(500)
await p.screenshot({ path: out, fullPage: full === '1' })
await b.close()

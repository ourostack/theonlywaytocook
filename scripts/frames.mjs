// Screenshots at named scroll positions. node scripts/frames.mjs <url> <outdir> <w> <h> [reduced] [recipe]
import { chromium, webkit } from 'playwright'
const [,, url, out, w = '1400', h = '900', reduced = '0', recipe = '', engine = 'chromium', only = ''] = process.argv
const b = await (engine === 'webkit' ? webkit : chromium).launch(engine === 'webkit' ? {} : { args: ['--mute-audio'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +w < 600 ? 2 : 1, reducedMotion: reduced === '1' ? 'reduce' : 'no-preference' })
const errs = []
p.on('pageerror', (e) => errs.push(String(e)))
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto(url + (recipe ? `?recipe=${recipe}` : ''), { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const shots = [['hero', 'top', 0]]
for (const c of [0.1, 0.45, 0.9]) shots.push([`chaos-${c}`, '.chaos', c])
shots.push(['place', '.place', 0.05])
for (const s of [0.02, 0.15, 0.3, 0.4, 0.5, 0.6, 0.7, 0.78, 0.88, 0.99]) shots.push([`stage-${s}`, '[data-stage]', s])
shots.push(['aha', '.aha', 0.25], ['aha2', '.aha', 0.7], ['close', '.close', 0.4])
for (const [name, sel, f] of shots) {
  if (only && !name.startsWith(only)) continue
  await p.evaluate(([sel, f]) => {
    if (sel === 'top') return scrollTo(0, 0)
    const el = document.querySelector(sel)
    const top = el.getBoundingClientRect().top + scrollY
    const range = sel === '[data-stage]' ? el.offsetHeight - innerHeight : el.offsetHeight
    scrollTo(0, top + range * f)
  }, [sel, f])
  await p.waitForTimeout(900)
  await p.screenshot({ path: `${out}/${name}.png` })
}
console.log('errors:', JSON.stringify(errs))
await b.close()

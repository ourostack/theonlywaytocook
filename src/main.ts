import './ouro/ouro-base.css'
import './ouro/ouro-plain.css'
import './style.css'
import { bowlSVG } from './art'
import { mountChaos } from './chaos'
import { recipes, type Tex } from './recipes'
import { JUMP, Stage } from './stage'

const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
let reduced = mq.matches

// Hero: a row of prep bowls, each settling into its place.
const heroBowls: [Tex, string[]][] = [
  ['julienne', ['#e1782b', '#f0954a']], ['mince', ['#f1e8cf', '#e2d3ad']], ['scallion', ['#5f9a3e', '#eef0d8']],
  ['chilies', ['#a3201b', '#c83b25']], ['seeds', ['#e7d2a2', '#c9a66b']],
]
document.querySelector('[data-hero-bowls]')!.innerHTML = heroBowls.map(([tex, colors], i) => `<span style="--i:${i}">${bowlSVG(tex, colors, 11 + i)}</span>`).join('')

// Chaos vignette.
const chaosFig = document.querySelector<HTMLElement>('[data-chaos]')!
const chaosSection = chaosFig.closest('section')!
const chaos = mountChaos(chaosFig)

// The stage.
const stageSection = document.querySelector<HTMLElement>('[data-stage]')!
const canvas = stageSection.querySelector<HTMLElement>('[data-canvas]')!
const caption = stageSection.querySelector<HTMLElement>('[data-caption]')!
const stage = new Stage(canvas, reduced, (t) => { if (caption.textContent !== t) caption.textContent = t })

// Accessible text version of each recipe, in Spoonjoy's shape.
const sr = stageSection.querySelector<HTMLElement>('[data-sr]')!
const renderSR = (id: string) => {
  const r = recipes.find((x) => x.id === id)!
  sr.innerHTML = `<h3>${r.name}, as steps</h3><ol>${r.steps.map((s) => `<li><b>${s.title}.</b> ${
    s.uses.length ? `Uses: ${s.uses.map((u) => r.steps[u - 1].title).join(', ')}. ` : ''}${
    s.ingredients.length ? `Ingredients: ${s.ingredients.map((i) => i.label).join(', ')}. ` : ''}${s.short}</li>`).join('')}</ol>`
}

// Switcher: an Ouro segmented choice, one radio per recipe.
const switcher = stageSection.querySelector<HTMLElement>('[data-switcher]')!
let current = new URLSearchParams(location.search).get('recipe') ?? recipes[0].id
if (!recipes.some((r) => r.id === current)) current = recipes[0].id
switcher.insertAdjacentHTML('beforeend', recipes.map((r) => `<label class="ouro-segment"><input type="radio" name="recipe" value="${r.id}"${r.id === current ? ' checked' : ''}>${r.switchLabel}</label>`).join(''))
const choose = (id: string) => {
  current = id
  const r = recipes.find((x) => x.id === id)!
  if (!built) { renderSR(id); return }
  if (reduced) { stage.setRecipe(r); renderSR(id); return }
  canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-in' }).finished.then(() => {
    stage.setRecipe(r)
    renderSR(id)
    canvas.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
  })
}
switcher.addEventListener('change', (e) => choose((e.target as HTMLInputElement).value))

// Jump: an Ouro segmented choice whose selection follows the scroll.
const toggle = stageSection.querySelector<HTMLElement>('[data-toggle]')!
const jumps = Array.from(toggle.querySelectorAll<HTMLInputElement>('input'))
const stageTop = () => stageSection.getBoundingClientRect().top + scrollY
const stageRange = () => stageSection.offsetHeight - innerHeight
let jumping = false
addEventListener('scrollend', () => { jumping = false })
// A click, not a change, so choosing the option already shown still jumps there.
toggle.addEventListener('click', (e) => {
  if (!(e.target instanceof HTMLInputElement)) return
  jumping = !reduced
  const p = JUMP[(e.target as HTMLInputElement).value as keyof typeof JUMP]
  scrollTo({ top: stageTop() + stageRange() * p, behavior: reduced ? 'auto' : 'smooth' })
})

// Scroll loop. Progress is smoothed toward its target so fast flicks still read.
let target = 0, shown = 0, chaosShown = 0, chaosTarget = 0, raf = 0
const measure = () => {
  const range = stageRange()
  target = Math.min(1, Math.max(0, (scrollY - stageTop()) / range))
  const cr = chaosSection.getBoundingClientRect()
  chaosTarget = Math.min(1, Math.max(0, (innerHeight * 0.55 - cr.top) / (cr.height - innerHeight * 0.2)))
  const at = target < 0.3 ? 'wall' : target < 0.8 ? 'place' : ''
  if (!jumping) for (const j of jumps) j.checked = j.value === at
}
const frame = () => {
  raf = 0
  const k = reduced ? 1 : 0.16
  shown += (target - shown) * k
  chaosShown += (chaosTarget - chaosShown) * (reduced ? 1 : 0.12)
  if (Math.abs(target - shown) < 0.0004) shown = target
  if (Math.abs(chaosTarget - chaosShown) < 0.0004) chaosShown = chaosTarget
  stage.render(shown)
  chaos(chaosShown)
  if (shown !== target || chaosShown !== chaosTarget) raf = requestAnimationFrame(frame)
}
const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(frame) }
addEventListener('scroll', kick, { passive: true })
let rw = 0
const ro = new ResizeObserver(() => {
  cancelAnimationFrame(rw)
  rw = requestAnimationFrame(() => { stage.layout(); stage.render(shown, true); kick() })
})
ro.observe(canvas)
mq.addEventListener('change', () => { reduced = mq.matches; stage.reduced = reduced; stage.render(shown, true) })

// Start. The stage is thousands of SVG nodes, so it is built only as it nears the screen.
let built = false
renderSR(current)
measure(); shown = target; chaosShown = chaosTarget
chaos(chaosShown)
const near = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return
  near.disconnect()
  built = true
  stage.setRecipe(recipes.find((r) => r.id === current)!)
  document.fonts.ready.then(() => { stage.layout(); stage.render(shown, true) })
}, { rootMargin: '200% 0px' })
near.observe(stageSection)

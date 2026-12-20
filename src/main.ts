import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/source-serif-4/opsz.css'
import '@fontsource-variable/source-serif-4/opsz-italic.css'
import '@fontsource/ibm-plex-sans-condensed/latin-400.css'
import '@fontsource/ibm-plex-sans-condensed/latin-500.css'
import '@fontsource/ibm-plex-sans-condensed/latin-600.css'
import './style.css'
import { bowlSVG } from './art'
import { mountChaos } from './chaos'
import { recipes } from './recipes'
import { JUMP, Stage } from './stage'

const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
let reduced = mq.matches

// Hero bowl.
const heroBowl = document.querySelector<HTMLElement>('[data-hero-bowl]')
if (heroBowl) heroBowl.innerHTML = bowlSVG('julienne', ['#e07a2e', '#f08a3c', '#c9601f'], 11)

// Chaos vignette.
const chaosFig = document.querySelector<HTMLElement>('[data-chaos]')!
const chaosSection = chaosFig.closest('section')!
const chaos = mountChaos(chaosFig, reduced)

// The stage.
const stageSection = document.querySelector<HTMLElement>('[data-stage]')!
const canvas = stageSection.querySelector<HTMLElement>('[data-canvas]')!
const caption = stageSection.querySelector<HTMLElement>('[data-caption]')!
let lastCaption = ''
const stage = new Stage(canvas, reduced, (t) => {
  if (t === lastCaption) return
  lastCaption = t
  caption.textContent = t
})

// Accessible text version of each recipe, in Spoonjoy's shape.
const sr = stageSection.querySelector<HTMLElement>('[data-sr]')!
const renderSR = (id: string) => {
  const r = recipes.find((x) => x.id === id)!
  sr.innerHTML = `<h3>${r.name}, as steps</h3><ol>${r.steps.map((s) => `<li><b>${s.title}.</b> ${
    s.uses.length ? `Uses: ${s.uses.map((u) => r.steps[u - 1].title).join(', ')}. ` : ''}${
    s.ingredients.length ? `Ingredients: ${s.ingredients.map((i) => i.label).join(', ')}. ` : ''}${s.short}</li>`).join('')}</ol>`
}

// Switcher.
const switcher = stageSection.querySelector<HTMLElement>('[data-switcher]')!
let current = new URLSearchParams(location.search).get('recipe') ?? recipes[0].id
if (!recipes.some((r) => r.id === current)) current = recipes[0].id
switcher.innerHTML = recipes.map((r) => `<button type="button" data-recipe="${r.id}">${r.switchLabel}</button>`).join('')
const setPressed = () => switcher.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.recipe === current)))
const choose = (id: string) => {
  current = id
  setPressed()
  const r = recipes.find((x) => x.id === id)!
  if (reduced) { stage.setRecipe(r); renderSR(id); return }
  canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-in' }).finished.then(() => {
    stage.setRecipe(r)
    renderSR(id)
    canvas.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' })
  })
}
switcher.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-recipe]')
  if (b && b.dataset.recipe !== current) choose(b.dataset.recipe!)
})

// Jump buttons.
const toggle = stageSection.querySelector<HTMLElement>('[data-toggle]')!
const stageTop = () => stageSection.getBoundingClientRect().top + scrollY
const stageRange = () => stageSection.offsetHeight - innerHeight
toggle.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-jump]')
  if (!b) return
  const p = JUMP[b.dataset.jump as keyof typeof JUMP]
  scrollTo({ top: stageTop() + stageRange() * p, behavior: reduced ? 'auto' : 'smooth' })
})

// Scroll loop. Progress is smoothed toward its target so fast flicks still read.
let target = 0, shown = 0, chaosShown = 0, chaosTarget = 0, raf = 0
const measure = () => {
  const range = stageRange()
  target = Math.min(1, Math.max(0, (scrollY - stageTop()) / range))
  const cr = chaosSection.getBoundingClientRect()
  chaosTarget = Math.min(1, Math.max(0, (innerHeight * 0.55 - cr.top) / (cr.height - innerHeight * 0.2)))
  const pressed = target < 0.3 ? 'wall' : target < 0.8 ? 'place' : ''
  toggle.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.jump === pressed)))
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

// Start.
setPressed()
stage.setRecipe(recipes.find((r) => r.id === current)!)
renderSR(current)
measure(); shown = target; chaosShown = chaosTarget
stage.render(shown, true); chaos(chaosShown)
document.fonts?.ready.then(() => { stage.layout(); stage.render(shown, true) })

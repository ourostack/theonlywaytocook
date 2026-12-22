import { mix, rng } from './art'

// A board and a pan, from above. Scroll moves time forward: the onion is
// diced in fits and never catches up, while the garlic in the pan goes gold,
// brown, then black. The oil's shimmer and the smoke move with the scroll too, so
// nothing runs while the page rests.

const f = (n: number) => n.toFixed(2)
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (t: number) => t * t * (3 - 2 * t)
const GARLIC = ['#f3ead2', '#efd9a0', '#dca54c', '#a8652a', '#5b3318', '#2a1a10']
const shade = (t: number) => {
  const x = clamp(t) * (GARLIC.length - 1), i = Math.min(GARLIC.length - 2, Math.floor(x))
  return mix(GARLIC[i], GARLIC[i + 1], x - i)
}
// Six bursts of chopping, each followed by a pause while the pan wants you.
const fits = (t: number) => { const x = clamp(t) * 6, k = Math.floor(x); return Math.min(6, k + smooth(clamp((x - k) / 0.45))) / 6 }

export function mountChaos(fig: HTMLElement) {
  const r = rng(7)
  const gauss = () => (r() + r() + r() - 1.5) / 1.5
  const pieces = (n: number, piece: (i: number) => [number, number, number, string]) =>
    Array.from({ length: n }, (_, i) => piece(i)).map(([x, y, a, el]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">${el}</g>`).join('')

  // The heap grows outward from its middle, so sort the dice by distance.
  const heap = Array.from({ length: 72 }, () => [6 + gauss() * 22, 30 + gauss() * 13] as const).sort((a, b) => Math.hypot(a[0] - 6, (a[1] - 30) * 1.6) - Math.hypot(b[0] - 6, (b[1] - 30) * 1.6))
  const dice = pieces(heap.length, (i) => { const w = 2.6 + r() * 1.4; return [heap[i][0], heap[i][1], r() * 90, `<rect class="pc" x="${f(-w / 2)}" y="${f(-w / 2)}" width="${f(w)}" height="${f(w * (0.8 + r() * 0.3))}" rx="0.6" fill="${r() > 0.5 ? '#f6eedd' : '#ece0c4'}" stroke="#d4c29b" stroke-width="0.25"/>`] })
  const inPan = (spread: number) => { const a = r() * 6.28, d = Math.sqrt(r()) * spread; return [60 + Math.cos(a) * d, -18 + Math.sin(a) * d] as const }
  const onion = pieces(16, () => { const [x, y] = inPan(16); return [x, y, r() * 360, `<path class="pc" d="M-2.6 0 Q 0 -2.2 2.6 0" stroke="#efe2c2" stroke-opacity="0.85" stroke-width="1.3" fill="none" stroke-linecap="round"/>`] })
  const burn: number[] = []
  const garlic = pieces(40, () => { const [x, y] = inPan(18); burn.push((r() - 0.5) * 0.22); return [x, y, r() * 180, `<ellipse class="pc" rx="${f(1.3 + r() * 0.8)}" ry="${f(0.9 + r() * 0.5)}" stroke-width="0.25"/>`] })
  const sheen = [0, 1, 2, 3].map((i) => `<circle class="ripple" cx="60" cy="-18" r="${9 + i * 5}" fill="none" stroke="#fff" stroke-width="0.4"/>`).join('')
  const smoke = [0, 1, 2, 3].map((i) => `<path class="wisp" d="M${53 + i * 5} -30 c -5 -8 5 -12 0 -19 c -5 -8 5 -11 0 -18" stroke="#a39d95" stroke-width="${2.6 - i * 0.3}" fill="none" stroke-linecap="round"/>`).join('')

  fig.innerHTML = `<svg viewBox="-56 -60 168 118" role="img" aria-label="A cutting board with a half-diced onion next to a pan of garlic that is starting to burn.">
    <defs>
      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dcbd90"/><stop offset="1" stop-color="#c49a66"/></linearGradient>
      <radialGradient id="pan" cx="45%" cy="40%" r="60%"><stop offset="0.75" stop-color="#3a3735"/><stop offset="0.92" stop-color="#262321"/><stop offset="1" stop-color="#1a1816"/></radialGradient>
      <radialGradient id="oil" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6a5630"/><stop offset="1" stop-color="#2c2620"/></radialGradient>
      <radialGradient id="onion" cx="50%" cy="85%" r="90%"><stop offset="0" stop-color="#fbf5e8"/><stop offset="1" stop-color="#e8d6af"/></radialGradient>
      <clipPath id="uncut"><rect class="uncut" x="-16" y="-16" width="32" height="18"/></clipPath>
    </defs>
    <g transform="rotate(-6 -10 20)">
      <rect x="-48" y="-12" width="80" height="66" rx="5" fill="#2b2117" opacity="0.12" transform="translate(2 3)"/>
      <rect x="-48" y="-12" width="80" height="66" rx="5" fill="url(#wood)"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M-46 ${f(-7 + i * 7.2)} q 40 ${f(r() * 4 - 2)} 76 ${f(r() * 3 - 1.5)}" stroke="#b88d5a" stroke-width="0.4" fill="none" opacity="0.45"/>`).join('')}
      <g transform="translate(-27 12) scale(1.15)" clip-path="url(#uncut)">
        <path d="M -14 0 A 14 14 0 0 1 14 0 Z" fill="url(#onion)" stroke="#d6c29a" stroke-width="0.4"/>
        ${[3.5, 7, 10.5].map((rr) => `<path d="M ${-rr} 0 A ${rr} ${rr} 0 0 1 ${rr} 0" stroke="#dfcda4" stroke-width="0.35" fill="none"/>`).join('')}
        <path d="M -14 0.3 L 14 0.3" stroke="#c9a46b" stroke-width="0.8"/>
      </g>
      <g class="dice">${dice}</g>
      <g transform="translate(4 -2) rotate(24)">
        <rect x="-2" y="-2.4" width="34" height="4.8" rx="1.6" fill="#cfd3d6"/>
        <rect x="-2" y="-2.4" width="34" height="1.2" rx="0.6" fill="#eef0f2"/>
        <rect x="-16" y="-2.2" width="15" height="4.4" rx="2" fill="#2b2521"/>
      </g>
    </g>
    <rect x="80" y="-31" width="30" height="9" rx="4.5" fill="#1d1b19" transform="rotate(-14 80 -26)"/>
    <circle cx="61.5" cy="-15" r="30" fill="#2b2117" opacity="0.15"/>
    <circle cx="60" cy="-18" r="30" fill="url(#pan)"/>
    <circle class="oil" cx="60" cy="-18" r="24" fill="url(#oil)"/>
    <g class="sheen">${sheen}</g>
    <g class="onion">${onion}</g>
    <g class="garlic">${garlic}</g>
    <g class="smoke">${smoke}</g>
    <path d="M 40 -38 A 30 30 0 0 1 72 -46" stroke="#fff" stroke-opacity="0.18" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  </svg>`

  const $ = (sel: string) => Array.from(fig.querySelectorAll<SVGElement>(sel))
  const dice$ = $('.dice .pc'), onion$ = $('.onion .pc'), garlic$ = $('.garlic .pc')
  const uncut = fig.querySelector<SVGRectElement>('.uncut')!
  const smoke$ = fig.querySelector<SVGGElement>('.smoke')!, sheen$ = fig.querySelector<SVGGElement>('.sheen')!
  const ripple$ = $('.ripple'), wisp$ = $('.wisp')
  // Each piece arrives over a short span of its own, scaling up from 60%.
  const arrive = (els: SVGElement[], count: number) => els.forEach((el, i) => {
    const v = clamp(count - i)
    el.style.opacity = String(v)
    el.style.transform = v < 1 ? `scale(${f(0.6 + 0.4 * v)})` : ''
  })

  return (q: number) => {
    const chopped = fits(q / 0.82)
    arrive(dice$, chopped * dice$.length * 0.85)
    uncut.setAttribute('width', f(32 - 18 * chopped))
    arrive(onion$, clamp((q - 0.12) / 0.1) * onion$.length)
    arrive(garlic$, clamp((q - 0.26) / 0.1) * garlic$.length)
    const g = clamp((q - 0.3) / 0.5)
    garlic$.forEach((el, i) => {
      const c = shade(g + burn[i] * Math.min(1, g * 4))
      el.style.fill = c
      el.style.stroke = mix(c, '#000000', 0.25)
    })
    onion$.forEach((el) => el.style.stroke = mix('#efe2c2', '#c98f3e', g * 0.8))
    sheen$.style.opacity = String(f(Math.min(1, q * 3) * 0.5 * (1 - g)))
    smoke$.style.opacity = String(f(smooth(clamp((g - 0.55) / 0.35))))
    ripple$.forEach((el, i) => {
      const t = (q * 10 + i / 4) % 1
      el.style.opacity = f(Math.sin(t * Math.PI) * 0.6)
      el.style.transform = `scale(${f(0.6 + 0.45 * t)})`
    })
    wisp$.forEach((el, i) => {
      const t = (q * 8 + i / 4) % 1
      el.style.opacity = f(Math.sin(t * Math.PI) * 0.7)
      el.style.transform = `translateY(${f(6 - 16 * t)}px)`
    })
  }
}

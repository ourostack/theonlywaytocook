import { rng } from './art'

// A board and a pan, from above. Scroll moves time forward: the onion gets
// diced in fits while the garlic in the pan goes gold, brown, then black.

const f = (n: number) => n.toFixed(2)
const lerpColor = (stops: [number, string][], t: number) => {
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, a] = stops[i - 1], [t1, b] = stops[i]
      const k = (t - t0) / (t1 - t0)
      const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16)
      const ch = (p: number, s: number) => (p >> s) & 255
      const c = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * k)
      return `rgb(${c(16)},${c(8)},${c(0)})`
    }
  }
  return stops[stops.length - 1][1]
}

export function mountChaos(fig: HTMLElement, reduced: boolean) {
  const r = rng(7)
  // Diced onion pieces on the board, revealed in order.
  let dice = ''
  for (let i = 0; i < 70; i++) {
    const x = -20 + r() * 34, y = 16 + r() * 26
    const w = 2.6 + r() * 1.6
    dice += `<rect class="die" data-i="${i}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w * (0.8 + r() * 0.3))}" rx="0.6" transform="rotate(${f(r() * 60 - 30)} ${f(x)} ${f(y)})" fill="${r() > 0.5 ? '#f3ead8' : '#ece0c6'}" stroke="#d8c7a2" stroke-width="0.25"/>`
  }
  let garlic = ''
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 17
    const x = 60 + Math.cos(a) * d, y = -18 + Math.sin(a) * d
    garlic += `<rect class="g" x="${f(x)}" y="${f(y)}" width="${f(1.6 + r())}" height="${f(1.4 + r())}" rx="0.4" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})"/>`
  }
  let sheen = ''
  for (let i = 0; i < 5; i++) sheen += `<circle class="ripple" cx="60" cy="-18" r="${8 + i * 5}" fill="none" stroke="#fff" stroke-width="0.4" style="animation-delay:${i * 0.5}s"/>`
  let smoke = ''
  for (let i = 0; i < 4; i++) smoke += `<path class="wisp" d="M${55 + i * 4} -30 c -6 -10 6 -16 0 -26 c -6 -10 6 -14 0 -24" stroke="#9a948c" stroke-width="${2.6 - i * 0.3}" fill="none" stroke-linecap="round" style="animation-delay:${i * 0.7}s"/>`

  fig.innerHTML = `<svg viewBox="-60 -70 160 140" role="img" aria-label="A cutting board with a half-diced onion next to a pan of garlic that is starting to burn.">
    <defs>
      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9b98c"/><stop offset="1" stop-color="#c49a66"/></linearGradient>
      <radialGradient id="pan" cx="45%" cy="40%" r="60%"><stop offset="0.75" stop-color="#3a3735"/><stop offset="0.92" stop-color="#262321"/><stop offset="1" stop-color="#1a1816"/></radialGradient>
      <radialGradient id="oil" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#5a4a2c" stop-opacity="0.9"/><stop offset="1" stop-color="#2c2620" stop-opacity="0.9"/></radialGradient>
      <radialGradient id="onion" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f7f0e0"/><stop offset="1" stop-color="#e6d4ad"/></radialGradient>
    </defs>
    <g transform="rotate(-6 -5 20)">
      <rect x="-48" y="-14" width="76" height="66" rx="5" fill="#2b2117" opacity="0.12" transform="translate(2 3)"/>
      <rect x="-48" y="-14" width="76" height="66" rx="5" fill="url(#wood)"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M-46 ${f(-10 + i * 7.4)} q 38 ${f(r() * 4 - 2)} 72 ${f(r() * 3 - 1.5)}" stroke="#b88d5a" stroke-width="0.4" fill="none" opacity="0.5"/>`).join('')}
      <g transform="translate(-26 2)">
        <path d="M -14 0 A 14 14 0 0 1 14 0 Z" fill="url(#onion)" stroke="#d6c29a" stroke-width="0.4"/>
        ${[3, 6, 9, 12].map((rr) => `<path d="M ${-rr} 0 A ${rr} ${rr} 0 0 1 ${rr} 0" stroke="#e0cfa8" stroke-width="0.35" fill="none"/>`).join('')}
        <path d="M -14.5 0.6 A 14.5 14.5 0 0 0 14.5 0.6" stroke="#b9874b" stroke-width="1.2" fill="none" opacity="0.6"/>
      </g>
      <g class="dice">${dice}</g>
      <g transform="translate(6 -4) rotate(28)">
        <rect x="-2" y="-2.4" width="34" height="4.8" rx="1.6" fill="#cfd3d6"/>
        <rect x="-2" y="-2.4" width="34" height="1.2" rx="0.6" fill="#eef0f2"/>
        <rect x="-16" y="-2.2" width="15" height="4.4" rx="2" fill="#2b2521"/>
      </g>
    </g>
    <g>
      <rect x="72" y="-24" width="34" height="9" rx="4.5" fill="#1d1b19" transform="rotate(-14 72 -18)"/>
      <circle cx="61" cy="-15" r="30" fill="#2b2117" opacity="0.15"/>
      <circle cx="60" cy="-18" r="30" fill="url(#pan)"/>
      <circle cx="60" cy="-18" r="24" fill="url(#oil)"/>
      <g class="sheen">${sheen}</g>
      <g class="garlic">${garlic}</g>
      <g class="smoke">${smoke}</g>
      <path d="M 40 -38 A 30 30 0 0 1 72 -46" stroke="#fff" stroke-opacity="0.18" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    </g>
  </svg>`

  const dice$ = Array.from(fig.querySelectorAll<SVGElement>('.die'))
  const garlic$ = Array.from(fig.querySelectorAll<SVGElement>('.g'))
  const smoke$ = fig.querySelector<SVGGElement>('.smoke')!
  const sheen$ = fig.querySelector<SVGGElement>('.sheen')!
  const garlicStops: [number, string][] = [[0, '#f4ecd6'], [0.35, '#f1e3b8'], [0.55, '#e3b45a'], [0.72, '#a9672b'], [0.86, '#5a3418'], [1, '#2a1a10']]
  if (reduced) fig.classList.add('reduced')

  return (q: number) => {
    // The onion is diced in fits and never catches up.
    const diced = Math.floor(Math.min(1, q * 1.15) * dice$.length * 0.8)
    dice$.forEach((d, i) => d.style.opacity = i < diced ? '1' : '0')
    const g = Math.max(0, (q - 0.18) / 0.82)
    const col = lerpColor(garlicStops, g)
    garlic$.forEach((el) => { el.style.fill = col; el.style.opacity = q > 0.16 ? '1' : '0' })
    sheen$.style.opacity = String(Math.min(1, q * 3) * 0.5)
    smoke$.style.opacity = String(Math.max(0, (g - 0.62) / 0.38))
  }
}

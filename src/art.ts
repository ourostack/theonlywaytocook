// Top-down food drawings, generated as SVG. Everything is drawn in a
// -50..50 box. A seeded random keeps each drawing identical between renders.

import type { Tex } from './recipes'

export function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >> 17
    s ^= s << 5; s >>>= 0
    return s / 4294967296
  }
}

export function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}

let uid = 0
const f = (n: number) => n.toFixed(2)

/** Random point inside a disc of radius r, biased toward even cover. */
function inDisc(r: () => number, R: number) {
  const a = r() * Math.PI * 2
  const d = Math.sqrt(r()) * R
  return [Math.cos(a) * d, Math.sin(a) * d]
}

export function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16)
  const ch = (p: number, s: number) => (p >> s) & 255
  const c = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t)
  return '#' + ((1 << 24) | (c(16) << 8 << 8) | (c(8) << 8) | c(0)).toString(16).slice(1)
}

/** The contents of a bowl or a wedge: SVG elements, unclipped, centred at 0,0. */
export function texture(tex: Tex, colors: string[], R: number, seed: number): string {
  const r = rng(seed)
  const [c1, c2 = c1] = colors
  let s = ''
  switch (tex) {
    case 'rice': {
      s += `<circle r="${R}" fill="${mix(c1, c2, 0.5)}"/>`
      const n = Math.round(R * R * 0.3)
      for (let i = 0; i < n; i++) {
        const [x, y] = inDisc(r, R)
        const a = r() * 180
        const shade = mix('#ffffff', c2, r() * 0.7)
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R * 0.065)}" ry="${f(R * 0.03)}" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${shade}" stroke="#d9d0bb" stroke-width="0.15"/>`
      }
      break
    }
    case 'paste':
    case 'liquid':
    case 'broth': {
      const id = `g${++uid}`
      s += `<defs><radialGradient id="${id}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></radialGradient></defs>`
      s += `<circle r="${R}" fill="url(#${id})"/>`
      if (tex === 'paste') {
        for (let i = 0; i < 5; i++) {
          const a = r() * 6.28, d = R * (0.2 + r() * 0.5)
          s += `<path d="M${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)} q ${f(R * 0.2)} ${f(-R * 0.1)} ${f(R * 0.35)} 0" stroke="${mix(c1, '#000000', 0.25)}" stroke-width="${f(R * 0.04)}" fill="none" stroke-linecap="round" opacity="0.35"/>`
        }
      }
      if (tex === 'broth') {
        for (let i = 0; i < 26; i++) {
          const [x, y] = inDisc(r, R * 0.92)
          s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * (0.015 + r() * 0.04))}" fill="#e2472a" opacity="${f(0.35 + r() * 0.4)}"/>`
        }
      }
      s += `<ellipse cx="${f(-R * 0.32)}" cy="${f(-R * 0.38)}" rx="${f(R * 0.28)}" ry="${f(R * 0.1)}" transform="rotate(-30 ${f(-R * 0.32)} ${f(-R * 0.38)})" fill="#ffffff" opacity="0.38"/>`
      break
    }
    case 'powder': {
      s += `<circle r="${R}" fill="#ebe7dc"/>`
      s += `<circle r="${R * 0.72}" fill="${c1}"/>`
      for (let i = 0; i < 90; i++) {
        const [x, y] = inDisc(r, R * 0.75)
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.025)}" fill="${r() > 0.5 ? c2 : '#ffffff'}"/>`
      }
      break
    }
    case 'mince': {
      s += `<circle r="${R}" fill="#efebe2"/>`
      for (let i = 0; i < 60; i++) {
        const [x, y] = inDisc(r, R * 0.68)
        const w = R * (0.06 + r() * 0.06)
        s += `<rect x="${f(x - w / 2)}" y="${f(y - w / 2)}" width="${f(w)}" height="${f(w * (0.7 + r() * 0.5))}" rx="${f(w * 0.25)}" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})" fill="${r() > 0.4 ? c1 : c2}" stroke="#cdbf9b" stroke-width="0.2"/>`
      }
      break
    }
    case 'slices': {
      s += `<circle r="${R}" fill="#efebe2"/>`
      for (let i = 0; i < 16; i++) {
        const [x, y] = inDisc(r, R * 0.62)
        const w = R * (0.22 + r() * 0.1)
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 0.62)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${c1}" stroke="${c2}" stroke-width="${f(R * 0.03)}"/>`
      }
      break
    }
    case 'strips': {
      s += `<circle r="${R}" fill="${mix(c1, '#000000', 0.3)}"/>`
      for (let i = 0; i < 34; i++) {
        const [x, y] = inDisc(r, R * 0.86)
        const len = R * (0.35 + r() * 0.3), wdt = R * (0.1 + r() * 0.06)
        const shade = mix(c1, c2, r())
        s += `<rect x="${f(x - len / 2)}" y="${f(y - wdt / 2)}" width="${f(len)}" height="${f(wdt)}" rx="${f(wdt / 2)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${shade}"/>`
        if (r() > 0.6) s += `<rect x="${f(x - len / 3)}" y="${f(y - wdt / 6)}" width="${f(len / 1.6)}" height="${f(wdt / 5)}" rx="1" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="#f2d7c8" opacity="0.35"/>`
      }
      break
    }
    case 'leaves': {
      s += `<circle r="${R}" fill="${mix(c1, '#000000', 0.35)}"/>`
      for (let i = 0; i < 26; i++) {
        const [x, y] = inDisc(r, R * 0.85)
        const L = R * (0.3 + r() * 0.22), W = L * 0.55, a = r() * 360
        const shade = mix(c1, c2, r())
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M${f(-L)} 0 Q 0 ${f(-W)} ${f(L)} 0 Q 0 ${f(W)} ${f(-L)} 0Z" fill="${shade}"/><path d="M${f(-L * 0.9)} 0 L ${f(L * 0.85)} 0" stroke="${mix(shade, '#ffffff', 0.25)}" stroke-width="${f(R * 0.015)}"/></g>`
      }
      break
    }
    case 'sprouts': {
      s += `<circle r="${R}" fill="#e9e2c9"/>`
      for (let i = 0; i < 30; i++) {
        const [x, y] = inDisc(r, R * 0.8)
        const a = r() * 6.28, L = R * (0.4 + r() * 0.3)
        const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L
        const cx = (x + x2) / 2 + (r() - 0.5) * R * 0.3, cy = (y + y2) / 2 + (r() - 0.5) * R * 0.3
        s += `<path d="M${f(x)} ${f(y)} Q ${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}" stroke="${c1}" stroke-width="${f(R * 0.05)}" fill="none" stroke-linecap="round"/>`
        s += `<ellipse cx="${f(x2)}" cy="${f(y2)}" rx="${f(R * 0.07)}" ry="${f(R * 0.05)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(x2)} ${f(y2)})" fill="${c2}"/>`
      }
      break
    }
    case 'julienne': {
      s += `<circle r="${R}" fill="${mix(c1, '#ffffff', 0.45)}"/>`
      for (let i = 0; i < 70; i++) {
        const [x, y] = inDisc(r, R * 0.85)
        const len = R * (0.35 + r() * 0.3), w = R * 0.045
        const a = r() * 180
        s += `<rect x="${f(x - len / 2)}" y="${f(y - w / 2)}" width="${f(len)}" height="${f(w)}" rx="${f(w / 3)}" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${r() > 0.3 ? c1 : mix(c1, c2, 0.6)}"/>`
      }
      break
    }
    case 'mushroom': {
      s += `<circle r="${R}" fill="${mix(c1, '#000000', 0.25)}"/>`
      for (let i = 0; i < 16; i++) {
        const [x, y] = inDisc(r, R * 0.75)
        const w = R * (0.2 + r() * 0.08), a = r() * 360
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M${f(-w)} 0 A ${f(w)} ${f(w * 0.8)} 0 0 1 ${f(w)} 0 Z" fill="${c1}"/><rect x="${f(-w * 0.18)}" y="0" width="${f(w * 0.36)}" height="${f(w * 0.7)}" rx="${f(w * 0.1)}" fill="${c2}"/><path d="M${f(-w * 0.85)} 0 L ${f(w * 0.85)} 0" stroke="${c2}" stroke-width="${f(w * 0.12)}"/></g>`
      }
      break
    }
    case 'oyster': {
      s += `<circle r="${R}" fill="${mix(c2, '#000000', 0.1)}"/>`
      for (let i = 0; i < 12; i++) {
        const [x, y] = inDisc(r, R * 0.6)
        const len = R * (0.55 + r() * 0.25), w = R * (0.16 + r() * 0.06), a = r() * 180
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="${f(-len / 2)}" y="${f(-w / 2)}" width="${f(len)}" height="${f(w)}" rx="${f(w / 2)}" fill="${c1}" stroke="${mix(c2, '#000000', 0.2)}" stroke-width="${f(R * 0.02)}"/><path d="M${f(-len / 2.6)} 0 L ${f(len / 2.6)} 0" stroke="${mix(c1, c2, 0.5)}" stroke-width="${f(R * 0.015)}"/></g>`
      }
      break
    }
    case 'egg': {
      s += `<circle r="${R}" fill="#ece7da"/>`
      const eggs = [[-R * 0.25, -R * 0.15], [R * 0.25, R * 0.18]]
      for (const [x, y] of eggs) {
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R * 0.34)}" ry="${f(R * 0.43)}" transform="rotate(${f(r() * 60 - 30)} ${f(x)} ${f(y)})" fill="#fbf7ee" stroke="#e3d9c3" stroke-width="${f(R * 0.02)}"/>`
        s += `<ellipse cx="${f(x - R * 0.08)}" cy="${f(y - R * 0.15)}" rx="${f(R * 0.1)}" ry="${f(R * 0.06)}" fill="#ffffff"/>`
      }
      break
    }
    case 'friedEgg': {
      const p = []
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.28, d = R * (0.82 + r() * 0.16)
        p.push(`${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)}`)
      }
      s += `<circle r="${R}" fill="#efe9dc"/>`
      s += `<path d="M${p.join(' L ')}Z" fill="#fffdf6" stroke="#f0e3c8" stroke-width="${f(R * 0.02)}" stroke-linejoin="round"/>`
      s += `<circle cx="${f(R * 0.05)}" cy="${f(R * 0.04)}" r="${f(R * 0.33)}" fill="${c2}"/>`
      s += `<ellipse cx="${f(-R * 0.06)}" cy="${f(-R * 0.08)}" rx="${f(R * 0.1)}" ry="${f(R * 0.06)}" fill="#ffffff" opacity="0.6"/>`
      break
    }
    case 'seeds': {
      s += `<circle r="${R}" fill="#efebe2"/>`
      for (let i = 0; i < 120; i++) {
        const [x, y] = inDisc(r, R * 0.7)
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R * 0.045)}" ry="${f(R * 0.026)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${r() > 0.5 ? c1 : c2}"/>`
      }
      break
    }
    case 'chilies': {
      s += `<circle r="${R}" fill="#efe8dc"/>`
      for (let i = 0; i < 14; i++) {
        const [x, y] = inDisc(r, R * 0.62)
        const len = R * (0.34 + r() * 0.12), w = R * 0.11, a = r() * 360
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M${f(-len / 2)} 0 Q 0 ${f(-w)} ${f(len / 2)} ${f(-w * 0.2)} Q 0 ${f(w)} ${f(-len / 2)} 0Z" fill="${r() > 0.4 ? c1 : c2}"/><rect x="${f(-len / 2 - w * 0.4)}" y="${f(-w * 0.15)}" width="${f(w * 0.5)}" height="${f(w * 0.3)}" fill="#6b7a2e"/></g>`
      }
      break
    }
    case 'peppercorns': {
      s += `<circle r="${R}" fill="#efe8dc"/>`
      for (let i = 0; i < 70; i++) {
        const [x, y] = inDisc(r, R * 0.6)
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.05)}" fill="${r() > 0.5 ? c1 : c2}"/><circle cx="${f(x - R * 0.015)}" cy="${f(y - R * 0.015)}" r="${f(R * 0.015)}" fill="#ffffff" opacity="0.25"/>`
      }
      break
    }
    case 'peanuts': {
      s += `<circle r="${R}" fill="${mix(c2, '#000000', 0.15)}"/>`
      for (let i = 0; i < 40; i++) {
        const [x, y] = inDisc(r, R * 0.82)
        const w = R * (0.11 + r() * 0.03)
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 180)})"><ellipse rx="${f(w)}" ry="${f(w * 0.72)}" fill="${mix(c1, c2, r())}"/><path d="M0 ${f(-w * 0.7)} L 0 ${f(w * 0.7)}" stroke="${mix(c2, '#000000', 0.2)}" stroke-width="${f(R * 0.012)}"/></g>`
      }
      break
    }
    case 'cubes': {
      s += `<circle r="${R}" fill="${mix(c1, '#ffffff', 0.3)}"/>`
      for (let i = 0; i < 30; i++) {
        const [x, y] = inDisc(r, R * 0.82)
        const w = R * (0.17 + r() * 0.06)
        s += `<rect x="${f(x - w / 2)}" y="${f(y - w / 2)}" width="${f(w)}" height="${f(w)}" rx="${f(w * 0.25)}" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})" fill="${mix(c1, c2, r())}" stroke="${mix(c2, '#000000', 0.08)}" stroke-width="${f(R * 0.012)}"/>`
      }
      break
    }
    case 'scallion': {
      s += `<circle r="${R}" fill="#eeeadd"/>`
      for (let i = 0; i < 40; i++) {
        const [x, y] = inDisc(r, R * 0.72)
        const rad = R * (0.05 + r() * 0.04)
        const green = r() > 0.35
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${green ? mix(c1, '#ffffff', 0.35) : c2}" stroke="${green ? c1 : '#cfd6a8'}" stroke-width="${f(R * 0.025)}"/>`
      }
      break
    }
    case 'noodles': {
      s += `<circle r="${R}" fill="${mix(c1, '#ffffff', 0.25)}"/>`
      for (let i = 0; i < 26; i++) {
        const y0 = -R + (i / 26) * 2 * R
        let d = `M${f(-R)} ${f(y0)}`
        for (let x = -R; x <= R; x += R / 4) d += ` Q ${f(x + R / 8)} ${f(y0 + (r() - 0.5) * R * 0.35)} ${f(x + R / 4)} ${f(y0 + (r() - 0.5) * R * 0.12)}`
        s += `<path d="${d}" stroke="${r() > 0.5 ? c1 : c2}" stroke-width="${f(R * 0.05)}" fill="none" stroke-linecap="round"/>`
      }
      break
    }
    case 'stirfry': {
      s += `<circle r="${R}" fill="#6a3a1e"/>`
      for (let i = 0; i < 18; i++) {
        const [x, y] = inDisc(r, R * 0.8)
        const w = R * 0.2
        s += `<rect x="${f(x - w / 2)}" y="${f(y - w / 2)}" width="${f(w)}" height="${f(w)}" rx="${f(w * 0.3)}" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})" fill="${mix(c1, c2, r())}"/>`
      }
      s += texture('chilies', ['#a3201b', '#c83b25'], R * 0.9, seed + 1).replace(/<circle r="[^"]+" fill="#efe8dc"\/>/, '')
      s += texture('peanuts', ['#d7a96a', '#b98547'], R * 0.85, seed + 2).replace(/<circle r="[^"]+" fill="[^"]+"\/>/, '')
      s += `<ellipse cx="${f(-R * 0.3)}" cy="${f(-R * 0.35)}" rx="${f(R * 0.3)}" ry="${f(R * 0.1)}" transform="rotate(-30 ${f(-R * 0.3)} ${f(-R * 0.35)})" fill="#ffffff" opacity="0.22"/>`
      break
    }
  }
  return s
}

/** A white ceramic prep bowl seen from above, with contents. */
export function bowlSVG(tex: Tex, colors: string[], seed: number, opts: { contentId?: string } = {}) {
  const id = ++uid
  const R = 34
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true" class="bowl-svg">
  <defs>
    <radialGradient id="rim${id}" cx="45%" cy="40%" r="60%"><stop offset="0.78" stop-color="#ffffff"/><stop offset="0.93" stop-color="#ece8df"/><stop offset="1" stop-color="#d9d3c6"/></radialGradient>
    <radialGradient id="well${id}" cx="50%" cy="50%" r="50%"><stop offset="0.7" stop-color="#f7f5f0"/><stop offset="1" stop-color="#ddd7ca"/></radialGradient>
    <radialGradient id="shade${id}" cx="50%" cy="50%" r="50%"><stop offset="0.82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></radialGradient>
    <clipPath id="clip${id}"><circle r="${R}"/></clipPath>
  </defs>
  <circle cx="2.5" cy="3.5" r="46" fill="#2b2117" opacity="0.10"/>
  <circle r="46" fill="url(#rim${id})"/>
  <circle r="${R + 3}" fill="url(#well${id})"/>
  <g clip-path="url(#clip${id})"><g class="bowl-content"${opts.contentId ? ` id="${opts.contentId}"` : ''}>${texture(tex, colors, R, seed)}<circle r="${R}" fill="url(#shade${id})"/></g></g>
  <path d="M -30 -30 A 42 42 0 0 1 10 -42" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.9"/>
</svg>`
}

/** The finished dish, drawn from its components. */
export function dishSVG(kind: 'dolsot' | 'plate' | 'ramen', parts: { tex: Tex; colors: string[] }[], seed: number) {
  const id = ++uid
  const R = 38
  let inner = ''
  if (kind === 'dolsot') {
    inner += texture('rice', ['#f6f2e7', '#e9e2cf'], R, seed)
    const toppings = parts.filter((p) => p.tex !== 'rice' && p.tex !== 'paste' && p.tex !== 'friedEgg')
    const n = toppings.length
    toppings.forEach((p, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2
      const cid = `w${id}_${i}`
      const pr = R * 0.96, ir = R * 0.36
      const path = `M ${f(Math.cos(a0) * ir)} ${f(Math.sin(a0) * ir)} L ${f(Math.cos(a0) * pr)} ${f(Math.sin(a0) * pr)} A ${pr} ${pr} 0 0 1 ${f(Math.cos(a1) * pr)} ${f(Math.sin(a1) * pr)} L ${f(Math.cos(a1) * ir)} ${f(Math.sin(a1) * ir)} A ${ir} ${ir} 0 0 0 ${f(Math.cos(a0) * ir)} ${f(Math.sin(a0) * ir)} Z`
      inner += `<clipPath id="${cid}"><path d="${path}"/></clipPath><g clip-path="url(#${cid})">${texture(p.tex, p.colors, R, seed + i * 7)}</g>`
      inner += `<path d="${path}" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="0.6"/>`
    })
    inner += `<g transform="scale(0.42)">${texture('friedEgg', ['#fffdf5', '#f2b21c'], R, seed + 99).replace(/<circle r="[^"]+" fill="#efe9dc"\/>/, '')}</g>`
    inner += `<g transform="translate(${f(R * 0.2)} ${f(R * 0.22)}) scale(0.13)">${texture('paste', ['#a82c1c', '#c8412a'], R, seed + 5)}</g>`
    for (let i = 0, r = rng(seed + 3); i < 60; i++) {
      const [x, y] = inDisc(r, R * 0.9)
      inner += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="0.9" ry="0.5" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="#e9d6a8"/>`
    }
  } else if (kind === 'plate') {
    inner += texture('stirfry', ['#c98a52', '#e0a86d'], R, seed)
    inner += texture('scallion', ['#5f9a3e', '#eef0d8'], R * 0.9, seed + 4).replace(/<circle r="[^"]+" fill="#eeeadd"\/>/, '')
  } else {
    inner += texture('broth', ['#d9894a', '#c76a2e'], R, seed)
    inner += `<clipPath id="nclip${id}"><circle r="${R * 0.55}"/></clipPath><g opacity="0.95" clip-path="url(#nclip${id})">${texture('noodles', ['#f0d98c', '#e3c46a'], R * 0.55, seed + 1).replace(/<circle r="[^"]+" fill="[^"]+"\/>/, '')}</g>`
    inner += `<g transform="translate(${f(R * 0.3)} ${f(-R * 0.25)}) scale(0.5)">${texture('oyster', ['#c99a5e', '#8a5a2e'], R, seed + 2).replace(/<circle r="[^"]+" fill="[^"]+"\/>/, '')}</g>`
    inner += `<g transform="translate(${f(-R * 0.35)} ${f(R * 0.3)}) scale(0.35)">${texture('scallion', ['#5f9a3e', '#eef0d8'], R, seed + 3).replace(/<circle r="[^"]+" fill="#eeeadd"\/>/, '')}</g>`
  }
  const rim = kind === 'dolsot'
    ? `<radialGradient id="rim${id}" cx="45%" cy="40%" r="60%"><stop offset="0.8" stop-color="#3a3532"/><stop offset="0.95" stop-color="#24201d"/><stop offset="1" stop-color="#151210"/></radialGradient>`
    : `<radialGradient id="rim${id}" cx="45%" cy="40%" r="60%"><stop offset="0.8" stop-color="#ffffff"/><stop offset="0.95" stop-color="#ebe6dc"/><stop offset="1" stop-color="#d4cdbf"/></radialGradient>`
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true" class="bowl-svg dish-svg">
  <defs>${rim}<clipPath id="dclip${id}"><circle r="${R}"/></clipPath>
  <radialGradient id="dshade${id}" cx="50%" cy="50%" r="50%"><stop offset="0.85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></radialGradient></defs>
  <circle cx="3" cy="4" r="48" fill="#2b2117" opacity="0.14"/>
  <circle r="48" fill="url(#rim${id})"/>
  <g clip-path="url(#dclip${id})">${inner}<circle r="${R}" fill="url(#dshade${id})"/></g>
  <path d="M -32 -32 A 45 45 0 0 1 12 -45" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="${kind === 'dolsot' ? 0.25 : 0.9}"/>
</svg>`
}

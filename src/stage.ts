import { bowlSVG, dishSVG, hash } from './art'
import type { Recipe } from './recipes'

// ---------------------------------------------------------------------------
// Timeline. One progress value p (0–1) drives the whole stage.
// ---------------------------------------------------------------------------
const T = {
  readStart: 0.05, readEnd: 0.22,
  traysStart: 0.245, traysEnd: 0.32,
  chipsStart: 0.27, chipsEnd: 0.52,
  wallFadeStart: 0.215, wallFadeEnd: 0.265,
  textStart: 0.53, textEnd: 0.61,
  collapseStart: 0.66, collapseEnd: 0.74,
  moveStart: 0.72, moveEnd: 0.84,
  edgesStart: 0.82, edgesEnd: 0.93,
  dishStart: 0.9, dishEnd: 0.98,
}
export const JUMP = { wall: 0.015, place: 0.6, graph: 0.97 }

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const back = (t: number) => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }

interface Rect { x: number; y: number; w: number; h: number }
interface ChipModel {
  el: HTMLElement
  step: number; idx: number; order: number
  line: string
  from: Rect; fromScale: number
  to: { x: number; y: number }; toScale: number
}
interface BowlModel { el: HTMLElement; content: SVGGElement | null; step: number; idx: number; c: { x: number; y: number }; d: number }

export class Stage {
  canvas: HTMLElement
  recipe!: Recipe
  reduced: boolean
  W = 0; H = 0
  wall!: HTMLElement
  wallScale = 1
  lineEls = new Map<string, HTMLElement>()
  lineChips = new Map<string, ChipModel[]>()
  mentions: { el: HTMLElement; step: number; idx: number }[] = []
  dots: { el: HTMLElement; step: number }[] = []
  trays: { el: HTMLElement; text: HTMLElement; rect: Rect }[] = []
  bowls: BowlModel[] = []
  chips: ChipModel[] = []
  nodes: { el: HTMLElement; label: HTMLElement; d: number; from: { x: number; y: number }; to: { x: number; y: number }; labelSide: 'below' | 'right' }[] = []
  edges: { el: SVGPathElement; len: number; depth: number }[] = []
  edgeSvg!: SVGSVGElement
  dish!: HTMLElement
  dishLabel!: HTMLElement
  dishRect!: Rect
  maxDepth = 1
  p = 0
  onCaption: (text: string) => void

  constructor(canvas: HTMLElement, reduced: boolean, onCaption: (t: string) => void) {
    this.canvas = canvas
    this.reduced = reduced
    this.onCaption = onCaption
  }

  // -------------------------------------------------------------------------
  // Build
  // -------------------------------------------------------------------------
  setRecipe(recipe: Recipe) {
    this.recipe = recipe
    this.canvas.textContent = ''
    this.lineEls.clear(); this.lineChips.clear()
    this.mentions = []; this.dots = []; this.trays = []; this.bowls = []; this.chips = []; this.nodes = []; this.edges = []

    const r = recipe
    // The wall of text.
    const wall = document.createElement('article')
    wall.className = 'wall'
    const paras = r.paragraphs.map((ns) => `<p>${ns.map((n) => this.stepSentence(n)).join(' ')}</p>`).join('')
    wall.innerHTML = `
      <h3>${r.name}</h3>
      <p class="dek">${r.serves}. ${r.dek}</p>
      <div class="wall-cols">
        <div><p class="wall-head">Ingredients</p><ul class="wall-list">${r.lines.map((l) => `<li data-line="${l.key}"><span class="line-text">${l.text}</span><span class="dots"></span></li>`).join('')}</ul></div>
        <div class="wall-method"><p class="wall-head">Method</p>${paras}</div>
      </div>`
    this.canvas.append(wall)
    this.wall = wall
    wall.querySelectorAll<HTMLElement>('li[data-line]').forEach((li) => this.lineEls.set(li.dataset.line!, li))
    wall.querySelectorAll<HTMLElement>('.mention').forEach((el) => this.mentions.push({ el, step: +el.dataset.step!, idx: +el.dataset.idx! }))
    // A coloured dot on the list line for every step that will use it.
    r.steps.forEach((s, si) => s.ingredients.forEach((ing) => {
      const dots = this.lineEls.get(ing.line)?.querySelector('.dots')
      if (!dots) return
      const i = document.createElement('i')
      i.style.background = s.color
      dots.append(i)
      this.dots.push({ el: i, step: si })
    }))

    // Edges sit under the nodes.
    const svgNS = 'http://www.w3.org/2000/svg'
    this.edgeSvg = document.createElementNS(svgNS, 'svg') as SVGSVGElement
    this.edgeSvg.classList.add('edges')
    this.canvas.append(this.edgeSvg)

    // Trays, bowls and nodes.
    r.steps.forEach((s, si) => {
      const tray = document.createElement('div')
      tray.className = 'tray'
      const usesNames = s.uses.map((u) => r.steps[u - 1].title)
      const usesText = usesNames.length > 3 && s.uses.length === si ? `every step above` : usesNames.join(', ')
      tray.innerHTML = `<div class="tray-head"><span class="sw" style="background:${s.color}"></span><span class="n">${si + 1}</span><span>${s.title}</span></div>
        <div class="tray-text">${usesNames.length ? `<span class="uses">Using output from: <b>${usesText}</b></span>` : ''}${s.short}</div>`
      this.canvas.append(tray)
      this.trays.push({ el: tray, text: tray.querySelector('.tray-text')!, rect: { x: 0, y: 0, w: 0, h: 0 } })
    })
    r.steps.forEach((s, si) => s.ingredients.forEach((ing, ii) => {
      const b = document.createElement('div')
      b.className = 'bowl'
      b.innerHTML = bowlSVG(ing.tex, ing.colors, hash(r.id + ing.label + si))
      this.canvas.append(b)
      this.bowls.push({ el: b, content: b.querySelector('.bowl-content'), step: si, idx: ii, c: { x: 0, y: 0 }, d: 0 })
    }))
    const last = r.steps.length - 1
    r.steps.forEach((s, si) => {
      if (si === last) return
      const n = document.createElement('div')
      n.className = 'node'
      n.innerHTML = bowlSVG(s.output.tex, s.output.colors, hash(r.id + 'out' + si))
      const label = document.createElement('div')
      label.className = 'node-label'
      label.textContent = s.title
      this.canvas.append(n, label)
      this.nodes.push({ el: n, label, d: 0, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, labelSide: 'below' })
    })
    this.dish = document.createElement('div')
    this.dish.className = 'dish'
    this.dish.innerHTML = dishSVG(r.dish, r.steps.slice(0, last).map((s) => s.output), hash(r.id))
    this.dishLabel = document.createElement('div')
    this.dishLabel.className = 'dish-label'
    this.dishLabel.textContent = r.name
    this.canvas.append(this.dish, this.dishLabel)

    // Chips: one per ingredient per step, in step order.
    let order = 0
    r.steps.forEach((s, si) => s.ingredients.forEach((ing, ii) => {
      const el = document.createElement('span')
      el.className = 'chip'
      const short = ing.label.replace(/^[\d½¼¾⅓⅔\/\s.]+(?:(?:cups?|tbsp|tsp|g|kg|ml|cloves?)\s+)?/i, '')
      el.innerHTML = `<span class="full">${ing.label}</span><span class="short">${short || ing.label}</span>`
      this.canvas.append(el)
      const m: ChipModel = { el, step: si, idx: ii, order: order++, line: ing.line, from: { x: 0, y: 0, w: 0, h: 0 }, fromScale: 1, to: { x: 0, y: 0 }, toScale: 0.7 }
      this.chips.push(m)
      if (!this.lineChips.has(ing.line)) this.lineChips.set(ing.line, [])
      this.lineChips.get(ing.line)!.push(m)
    }))

    // Edges: one per step-output use.
    const depth: number[] = []
    const d = (i: number): number => depth[i] ??= r.steps[i].uses.length ? 1 + Math.max(...r.steps[i].uses.map((u) => d(u - 1))) : 0
    r.steps.forEach((_, i) => d(i))
    this.maxDepth = Math.max(...depth)
    r.steps.forEach((s, si) => s.uses.forEach((u) => {
      const path = document.createElementNS(svgNS, 'path') as SVGPathElement
      path.setAttribute('stroke', r.steps[u - 1].color)
      path.dataset.from = String(u - 1)
      path.dataset.to = String(si)
      this.edgeSvg.append(path)
      this.edges.push({ el: path, len: 0, depth: depth[u - 1] })
    }))
    ;(this as unknown as { depth: number[] }).depth = depth

    this.layout()
    this.render(this.p, true)
  }

  stepSentence(n: number) {
    const s = this.recipe.steps[n - 1]
    let i = 0
    const html = s.long.replace(/\{([^}]+)\}/g, (_m, word) => `<span class="mention" data-step="${n - 1}" data-idx="${i++}">${word}</span>`)
    return `<span class="wstep" data-step="${n - 1}">${html}</span>`
  }

  // -------------------------------------------------------------------------
  // Layout: compute every state's geometry for the current size.
  // -------------------------------------------------------------------------
  layout() {
    const cr = this.canvas.getBoundingClientRect()
    this.W = cr.width; this.H = cr.height
    const W = this.W, H = this.H
    const narrow = W < 640
    const pad = narrow ? 10 : 20
    this.canvas.classList.toggle('narrow', narrow)

    // Wall: natural size, then scale to fit.
    const wall = this.wall
    wall.classList.toggle('narrow', W < 760)
    wall.style.transform = 'none'
    wall.style.width = `${Math.min(W - pad * 2, narrow ? 560 : 1000)}px`
    const ww = wall.offsetWidth, wh = wall.offsetHeight
    const s = Math.min(1, (H - pad * 2) / wh, (W - pad * 2) / ww)
    this.wallScale = s
    const wx = (W - ww * s) / 2, wy = Math.max(pad, (H - wh * s) / 2)
    wall.style.transform = `translate(${wx}px, ${wy}px) scale(${s})`
    wall.dataset.x = String(wx); wall.dataset.y = String(wy)

    // Chip starting points: over their list line.
    for (const [key, li] of this.lineEls) {
      const t = li.querySelector('.line-text') as HTMLElement
      const r = { x: wx + t.offsetLeft * s + li.offsetLeft * 0, y: 0, w: 0, h: 0 }
      // offsetTop chains through the wall; walk up to it.
      let x = 0, y = 0, el: HTMLElement | null = t
      while (el && el !== wall) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent as HTMLElement | null }
      r.x = wx + x * s; r.y = wy + y * s; r.w = t.offsetWidth * s; r.h = t.offsetHeight * s
      const chips = this.lineChips.get(key) || []
      chips.forEach((c, k) => { c.from = { ...r, y: r.y + k * 0 }; c.fromScale = s * (parseFloat(getComputedStyle(t).fontSize) / 15) })
    }

    // Trays grid.
    const steps = this.recipe.steps
    const N = steps.length
    const top = 4
    const availW = W - pad * 2, availH = H - top - pad
    const gap = narrow ? 8 : 14
    let best = { score: -1, cols: 1, rows: 1, w: 0, h: 0 }
    for (let cols = 1; cols <= N; cols++) {
      const rows = Math.ceil(N / cols)
      const w = (availW - gap * (cols - 1)) / cols
      const h = (availH - gap * (rows - 1)) / rows
      const score = Math.min(w / 1.2, h) * (rows * cols - N > cols - 1 ? 0.7 : 1)
      if (score > best.score) best = { score, cols, rows, w, h }
    }
    let { cols, rows, w: tw, h: th } = best
    if (tw / th > 1.9) tw = th * 1.9
    const gridW = cols * tw + (cols - 1) * gap, gridH = rows * th + (rows - 1) * gap
    const gx = (W - gridW) / 2, gy = top + (availH - gridH) / 2
    const headH = 26
    steps.forEach((st, si) => {
      const col = si % cols, row = Math.floor(si / cols)
      // Centre a short last row.
      const inRow = row === rows - 1 ? N - cols * (rows - 1) : cols
      const offset = row === rows - 1 ? ((cols - inRow) * (tw + gap)) / 2 : 0
      const rect = { x: gx + offset + col * (tw + gap), y: gy + row * (th + gap), w: tw, h: th }
      const tray = this.trays[si]
      tray.rect = rect
      tray.el.style.width = `${rect.w}px`; tray.el.style.height = `${rect.h}px`
      tray.text.style.fontSize = narrow || th < 150 ? '0.72rem' : ''
      const textH = tray.text.offsetHeight + 12
      // Bowls inside the tray.
      const k = st.ingredients.length
      if (!k) return
      const perRow = k <= 3 ? k : Math.ceil(k / 2)
      const bRows = Math.ceil(k / perRow)
      const regionTop = rect.y + headH, regionH = rect.h - headH - textH
      const labelH = narrow ? 13 : 16
      const dd = Math.max(14, Math.min((rect.w - 12) / perRow * (narrow ? 0.8 : 0.86), (regionH / bRows) - labelH - 2, 112))
      st.ingredients.forEach((_, ii) => {
        const r0 = Math.floor(ii / perRow), c0 = ii % perRow
        const inThis = r0 === bRows - 1 ? k - perRow * (bRows - 1) : perRow
        const cellW = rect.w / perRow
        const cx = rect.x + (perRow - inThis) * cellW / 2 + cellW * (c0 + 0.5)
        const cellH = regionH / bRows
        const cy = regionTop + cellH * r0 + (cellH - labelH) / 2
        const b = this.bowls.find((b) => b.step === si && b.idx === ii)!
        b.c = { x: cx, y: cy }; b.d = dd
        const chip = this.chips.find((c) => c.step === si && c.idx === ii)!
        const labelSize = narrow ? 8.5 : Math.min(12, Math.max(9.5, dd * 0.15))
        chip.toScale = labelSize / 15
        const was = chip.el.classList.contains('flying')
        chip.el.classList.add('flying')
        const chipW = chip.el.offsetWidth * chip.toScale
        chip.el.classList.toggle('flying', was)
        chip.to = { x: cx - chipW / 2, y: cy + dd / 2 + 2 + labelSize * 0.6 }
      })
    })

    // Graph.
    const depth = (this as unknown as { depth: number[] }).depth
    const last = N - 1
    const landscape = W > H * 1.05
    const layers: number[][] = []
    for (let i = 0; i < last; i++) (layers[depth[i]] ??= []).push(i)
    const L = this.maxDepth // number of non-final layers = maxDepth
    let dishD: number
    if (landscape) {
      dishD = Math.min(H * 0.62, W * 0.34)
      const dishX = W - pad - dishD * 0.55 - (W > 1100 ? W * 0.06 : 0)
      this.dishRect = { x: dishX - dishD / 2, y: H / 2 - dishD / 2 - 6, w: dishD, h: dishD }
      const left = pad + (W > 1100 ? W * 0.08 : 10)
      const right = this.dishRect.x - Math.max(60, W * 0.06)
      const colW = (right - left) / Math.max(1, L)
      layers.forEach((ids, li) => {
        const n = ids.length
        const lines = 1
        const perLine = Math.ceil(n / lines)
        const nd = Math.min(84, (H - 40) / perLine * 0.66, colW * 0.5)
        ids.forEach((id, k) => {
          const line = Math.floor(k / perLine), kk = k % perLine
          const inLine = Math.min(perLine, n - line * perLine)
          const slotH = (H - 30) / inLine
          const sub = Math.min(colW / lines, 230)
          const x = left + colW * li + (lines > 1 ? line * sub : 0) + nd / 2
          const y = 15 + slotH * (kk + 0.5) + (lines > 1 && line % 2 ? slotH / 2 : 0) - 6 - (lines > 1 ? slotH / 4 : 0)
          const u = (y - H / 2) / (H / 2)
          const xArc = x + (li === L - 1 && n > 3 ? Math.min(90, colW * 0.3) * (1 - u * u) : 0)
          const node = this.nodes[id]
          node.to = { x: xArc, y }; node.d = nd; node.labelSide = 'right'
        })
      })
    } else {
      dishD = Math.min(W * 0.62, H * 0.36)
      this.dishRect = { x: W / 2 - dishD / 2, y: H - pad - dishD - 18, w: dishD, h: dishD }
      const topY = pad + 6
      const bottomY = this.dishRect.y - 34
      const rowH = (bottomY - topY) / Math.max(1, L)
      layers.forEach((ids, li) => {
        const n = ids.length
        const perLine = Math.min(n, Math.max(2, Math.floor((W - pad * 2) / 96)))
        const lines = Math.ceil(n / perLine)
        const nd = Math.min(66, (W - pad * 2) / perLine * 0.62, rowH / lines * 0.58)
        ids.forEach((id, k) => {
          const line = Math.floor(k / perLine), kk = k % perLine
          const inLine = Math.min(perLine, n - line * perLine)
          const slotW = (W - pad * 2) / inLine
          const x = pad + slotW * (kk + 0.5)
          const y = topY + rowH * li + (rowH / lines) * (line + 0.4)
          const node = this.nodes[id]
          node.to = { x, y }; node.d = nd; node.labelSide = 'below'
        })
      })
    }
    this.nodes.forEach((n, i) => {
      const r = this.trays[i].rect
      n.from = { x: r.x + r.w / 2, y: r.y + r.h / 2 - 6 }
    })

    // Edge geometry.
    this.edgeSvg.setAttribute('width', String(W))
    this.edgeSvg.setAttribute('height', String(H))
    const dc = { x: this.dishRect.x + dishD / 2, y: this.dishRect.y + dishD / 2 }
    for (const e of this.edges) {
      const from = +e.el.dataset.from!, to = +e.el.dataset.to!
      const a = this.nodes[from].to
      const b = to === last ? dc : this.nodes[to].to
      const rb = to === last ? dishD * 0.42 : this.nodes[to].d * 0.5
      const ra = this.nodes[from].d * 0.5
      let dpath: string
      if (landscape) {
        const ang = Math.atan2(b.y - a.y, b.x - a.x)
        const ax = a.x + ra, ay = a.y
        const bx = b.x - Math.cos(ang) * rb, by = b.y - Math.sin(ang) * rb
        const mx = (ax + bx) / 2
        dpath = `M${ax} ${ay} C ${mx} ${ay}, ${mx} ${by}, ${bx} ${by}`
      } else {
        const ang = Math.atan2(b.y - a.y, b.x - a.x)
        const ax = a.x, ay = a.y + ra + 14
        const bx = b.x - Math.cos(ang) * rb, by = b.y - Math.sin(ang) * rb
        const my = (ay + by) / 2
        dpath = `M${ax} ${ay} C ${ax} ${my}, ${bx} ${my}, ${bx} ${by}`
      }
      e.el.setAttribute('d', dpath)
      e.len = e.el.getTotalLength()
      e.el.style.strokeDasharray = `${e.len} ${e.len}`
    }
  }

  // -------------------------------------------------------------------------
  // Render one frame for progress p.
  // -------------------------------------------------------------------------
  render(p: number, force = false) {
    if (!force && Math.abs(p - this.p) < 1e-5) return
    this.p = p
    const R = this.reduced
    const q = (t: number) => (R ? (t < 0.5 ? 0 : 1) : t)
    const steps = this.recipe.steps
    const N = steps.length

    // Reading: mentions and dots light up step by step.
    const read = span(p, T.readStart, T.readEnd)
    for (const m of this.mentions) {
      const on = read * N > m.step + (m.idx + 1) * 0.12
      const c = steps[m.step].color
      m.el.style.backgroundColor = on ? `${c}2e` : ''
      m.el.style.boxShadow = on ? `inset 0 -2px 0 ${c}` : ''
    }
    for (const d of this.dots) d.el.classList.toggle('on', read * N > d.step + 0.3)

    // Wall fades back.
    const wallFade = q(span(p, T.wallFadeStart, T.wallFadeEnd))
    this.wall.style.opacity = String(lerp(1, 0, easeInOut(wallFade)))
    this.wall.style.visibility = wallFade >= 1 ? 'hidden' : ''
    // Each list line hides once its chips leave.
    for (const [key, li] of this.lineEls) {
      const chips = this.lineChips.get(key)
      const lt = li.querySelector('.line-text') as HTMLElement
      if (!chips) { lt.style.opacity = ''; continue }
      const first = chips[0]
      lt.style.opacity = this.chipT(first, p) > 0 ? '0' : ''
    }

    // Trays.
    const collapse = q(span(p, T.collapseStart, T.collapseEnd))
    const move = q(span(p, T.moveStart, T.moveEnd))
    this.trays.forEach((t, i) => {
      const local = q(span(p, T.traysStart + (i / N) * 0.05, T.traysEnd - 0.03 + (i / N) * 0.03))
      const e = easeOut(local)
      const fadeOut = easeInOut(move)
      t.el.style.opacity = String(e * (1 - fadeOut))
      t.el.style.visibility = e * (1 - fadeOut) <= 0.001 ? 'hidden' : ''
      t.el.style.transform = `translate(${t.rect.x}px, ${t.rect.y + (1 - e) * 14}px)`
      const text = q(span(p, T.textStart + (i / N) * 0.04, T.textEnd))
      t.text.style.opacity = String(easeOut(text) * (1 - collapse))
      t.text.style.transform = `translateY(${(1 - easeOut(text)) * 6}px)`
    })

    // Bowls: appear with their tray, fill when their chip lands, shrink into the node.
    for (const b of this.bowls) {
      const tray = q(span(p, T.traysStart + (b.step / N) * 0.05, T.traysEnd + (b.step / N) * 0.03))
      const chip = this.chips.find((c) => c.step === b.step && c.idx === b.idx)!
      const ct = this.chipT(chip, p)
      const fill = R ? (ct >= 1 ? 1 : 0) : easeOut(clamp((ct - 0.6) / 0.4))
      const cl = easeInOut(collapse)
      const node = this.trays[b.step].rect
      const ncx = node.x + node.w / 2, ncy = node.y + node.h / 2 - 6
      const cx = lerp(b.c.x, ncx, cl), cy = lerp(b.c.y, ncy, cl)
      const scale = (b.d / 100) * (0.85 + 0.15 * easeOut(tray)) * (1 - cl * 0.7)
      b.el.style.transform = `translate(${cx - 50}px, ${cy - 50}px) scale(${scale})`
      const op = easeOut(tray) * (1 - cl)
      b.el.style.opacity = String(op)
      b.el.style.visibility = op <= 0.001 ? 'hidden' : ''
      if (b.content) b.content.style.transform = `scale(${R ? fill : 0.35 + 0.65 * fill})`
      if (b.content) b.content.style.opacity = String(fill)
    }

    // Chips fly from the list into labels under their bowls.
    for (const c of this.chips) {
      const t = this.chipT(c, p)
      const cl = easeInOut(collapse)
      if (t <= 0) {
        c.el.style.opacity = '0'
        c.el.style.visibility = 'hidden'
        continue
      }
      const e = R ? 1 : easeInOut(t)
      const fx = c.from.x, fy = c.from.y + c.from.h / 2
      const tx = c.to.x, ty = c.to.y
      const arc = R ? 0 : Math.sin(Math.PI * e) * Math.min(120, Math.hypot(tx - fx, ty - fy) * 0.22)
      const x = lerp(fx, tx, e) , y = lerp(fy, ty, e) - arc
      const s = lerp(c.fromScale, c.toScale, e)
      c.el.classList.toggle('flying', e > 0.5)
      c.el.style.visibility = ''
      c.el.style.opacity = String((R ? 1 : clamp(t * 6)) * (1 - cl))
      c.el.style.transform = `translate(${x}px, ${y}px) translateY(-50%) scale(${s})`
    }

    // Nodes: appear at the tray centre, then travel to the graph.
    const mv = easeInOut(move)
    this.nodes.forEach((n, i) => {
      const appear = easeOut(q(span(p, T.collapseStart + 0.03, T.collapseEnd + 0.02)))
      const x = lerp(n.from.x, n.to.x, mv), y = lerp(n.from.y, n.to.y, mv)
      const trayD = Math.min(this.trays[i].rect.w, this.trays[i].rect.h) * 0.5
      const d = lerp(trayD, n.d, mv) * (R ? 1 : 0.6 + 0.4 * back(appear))
      n.el.style.transform = `translate(${x - 50}px, ${y - 50}px) scale(${d / 100})`
      n.el.style.opacity = String(appear)
      n.el.style.visibility = appear <= 0.001 ? 'hidden' : ''
      const lab = easeOut(q(span(p, T.moveEnd - 0.03, T.moveEnd + 0.03)))
      const lx = n.labelSide === 'right' ? x + d / 2 + 10 : x
      const ly = n.labelSide === 'right' ? y : y + d / 2 + 10
      const lw = n.label.offsetWidth
      n.label.style.transform = n.labelSide === 'right'
        ? `translate(${lx}px, ${ly - 7}px)`
        : `translate(${lx - lw / 2}px, ${ly - 2}px)`
      n.label.style.opacity = String(lab)
    })

    // Edges draw from sources toward the dish.
    for (const e of this.edges) {
      const per = (T.edgesEnd - T.edgesStart) / Math.max(1, this.maxDepth)
      const t = q(span(p, T.edgesStart + e.depth * per, T.edgesStart + (e.depth + 1) * per))
      e.el.style.strokeDashoffset = String(e.len * (1 - easeInOut(t)))
      e.el.style.opacity = t > 0 ? '0.75' : '0'
    }

    // The finished dish.
    const dt = q(span(p, T.dishStart, T.dishEnd))
    const de = R ? dt : back(dt)
    const dr = this.dishRect
    this.dish.style.transform = `translate(${dr.x + dr.w / 2 - 50}px, ${dr.y + dr.h / 2 - 50}px) scale(${(dr.w / 100) * (0.7 + 0.3 * de)}) rotate(${(1 - de) * -20}deg)`
    this.dish.style.opacity = String(clamp(dt * 2))
    this.dish.style.visibility = dt <= 0 ? 'hidden' : ''
    const dlw = this.dishLabel.offsetWidth
    this.dishLabel.style.transform = `translate(${dr.x + dr.w / 2 - dlw / 2}px, ${dr.y + dr.h + 8}px)`
    this.dishLabel.style.opacity = String(clamp((dt - 0.5) * 2))

    this.onCaption(this.caption(p))
  }

  chipT(c: ChipModel, p: number) {
    const n = this.chips.length
    const window = T.chipsEnd - T.chipsStart
    const dur = Math.min(0.08, window * 0.45)
    const start = T.chipsStart + (c.order / Math.max(1, n - 1)) * (window - dur)
    return span(p, start, start + dur)
  }

  caption(p: number) {
    const r = this.recipe
    if (p < T.readStart) return `${r.name}, the way most recipes are printed.`
    if (p < T.traysStart) return 'Read it once, and notice which step uses what.'
    if (p < T.textStart - 0.02) return 'One tray per step. Every ingredient goes to the step that uses it.'
    if (p < T.collapseStart) return 'Now each step is one small job, with everything it needs in front of it.'
    if (p < T.edgesStart) return 'Each job makes one thing.'
    return r.id === 'bibimbap'
      ? 'And the things they make become dinner.'
      : r.id === 'kungpao' ? 'Some jobs make things that only another job uses.' : 'The broth is made from the tare and the mushrooms’ pot.'
  }
}

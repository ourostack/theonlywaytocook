import { bowlSVG, dishSVG } from '../src/art'
import { recipes } from '../src/recipes'
import { writeFileSync } from 'node:fs'
let html = '<body style="background:#f1f0ea;display:flex;flex-wrap:wrap;gap:12px;padding:16px;font:11px sans-serif">'
for (const r of recipes) for (const s of r.steps) {
  for (const i of s.ingredients) html += `<div style="width:120px;text-align:center"><div style="width:120px;height:120px">${bowlSVG(i.tex, i.colors, i.label.length * 31)}</div>${i.label}</div>`
  html += `<div style="width:120px;text-align:center;outline:1px dashed #999"><div style="width:120px;height:120px">${bowlSVG(s.output.tex, s.output.colors, 7)}</div>OUT ${s.title}</div>`
}
for (const r of recipes) html += `<div style="width:300px;height:300px">${dishSVG(r.dish, r.steps.map(s=>s.output), 11)}</div>`
writeFileSync('/private/tmp/claude-501/-Users-arimendelow-orca-workspaces-desk-theonlywaytocook/b9bd46cd-5add-4d92-aafa-f917e658c147/scratchpad/texsheet.html', html)

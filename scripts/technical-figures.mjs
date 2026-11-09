// Native HTML diagrams remain readable without JavaScript and reflow instead of shrinking on phones.
export function technicalFigure(d, esc) {
  if (!d) return '';
  const items = (list, render) => (list || []).map(render).join('');
  const node = (n) => `<div class="tech-node"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></div>`;
  let body;
  switch (d.kind) {
    case 'architecture':
      body = `<div class="tech-map"><div class="tech-boundary"><p class="tech-kicker">On the Mac</p><ol class="tech-stack">${items(d.layers, n => `<li>${node(n)}</li>`)}</ol><dl class="tech-stores">${items(d.stores, n => `<div><dt>${esc(n.title)}</dt><dd>${esc(n.body)}</dd></div>`)}</dl></div><div class="tech-transfer"><span aria-hidden="true">→</span><p>HTTPS<br>Selected context</p></div><div class="tech-external"><p class="tech-kicker">External services</p>${items(d.services, node)}<p class="tech-boundary-note">${esc(d.boundary)}</p></div></div>`;
      break;
    case 'execution':
      body = `<ol class="tech-process">${items(d.steps, (n, i) => `<li><span class="tech-step" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${node(n)}${n.detail ? `<details><summary>Inspect the control</summary><p>${esc(n.detail)}</p></details>` : ''}</li>`)}</ol>`;
      break;
    case 'memory':
      body = `<div class="tech-inputs">${items(d.inputs, node)}</div><p class="tech-join"><span aria-hidden="true">↓</span> ${esc(d.join)}</p><div class="tech-context">${node(d.context)}</div><p class="tech-join"><span aria-hidden="true">↓</span> ${esc(d.transfer)}</p><div class="tech-outputs">${items(d.outputs, node)}</div>`;
      break;
    case 'budget':
      body = `<ol class="tech-budget-path">${items(d.steps, n => `<li>${node(n)}</li>`)}</ol><dl class="tech-outcomes">${items(d.outcomes, n => `<div><dt>${esc(n.title)}</dt><dd>${esc(n.body)}</dd></div>`)}</dl>`;
      break;
    default:
      throw new Error(`Unknown technical diagram: ${d.kind}`);
  }
  return `<figure class="tech-figure" data-technical-diagram="${esc(d.kind)}">${body}<figcaption>${esc(d.caption)}</figcaption></figure>`;
}

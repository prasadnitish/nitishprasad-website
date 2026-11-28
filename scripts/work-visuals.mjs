import { esc } from "./templates.mjs";

export function workVisual(item) {
  const file = "../assets/work-films/" + esc(item.film);
  const claims = item.claims.map(claim => {
    const range = claim.before === undefined ? "" : ` data-before="${claim.before}" data-after="${claim.after}" data-unit="${esc(claim.unit)}"`;
    return `<li${range}><span class="label">${esc(claim.label)}</span><strong>${esc(claim.value)}</strong><p>${esc(claim.basis)}</p></li>`;
  });
  return `<div class="work-sequence"><ol class="claim-list" aria-label="${esc(item.name)} outcomes">${claims.join("")}</ol>
    <div class="claim-stage" aria-hidden="true"><video muted playsinline preload="none" poster="${file}.webp" data-film="${file}.mp4"></video>
    <div class="claim-overlay" hidden><span class="label"></span><strong></strong><p></p><div class="claim-meter" hidden><i></i></div></div></div>
    <button class="sequence-control" type="button" hidden>Play sequence</button></div>`;
}

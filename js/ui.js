const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const linkOk = (u) => /^(https?:\/\/|mailto:|tel:)/i.test(u || "");
const imgOk = (u) => /^(fotos\/[\w.-]+|https:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(u || "");
const corOk = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#ff2a2a");

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  $("#toasts").append(t);
  setTimeout(() => t.remove(), 3200);
}
function modal(html) {
  const d = $("#modal");
  d.innerHTML = html + `<div class="row" style="margin-top:14px"><button class="btn f s" data-fechar>Fechar</button></div>`;
  if (!d.open) d.showModal();
}
const fechar = () => $("#modal").open && $("#modal").close();
function confirmar(pergunta, sim) {
  modal(`<h3>${esc(pergunta)}</h3><div class="row" style="margin-top:16px"><button class="btn s" id="sim">Sim, pode fazer</button></div>`);
  $("#sim").onclick = () => { fechar(); sim(); };
}
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); toast("Copiado!"); }
  catch { modal(`<h3>Copie o texto</h3><textarea rows="8" readonly>${esc(texto)}</textarea>`); $("#modal textarea").select(); }
}
// estrela de pontas irregulares (desenhada em código)
function estrela(estilo) {
  const p = Array.from({ length: 22 }, (_, i) => { const r = i % 2 ? 12 : 34 + ((i * 7) % 17); const a = (i * Math.PI) / 11; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; });
  return `<svg class="estrela" style="${estilo}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${p}"/></svg>`;
}
const slug = (n) => String(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "membro";

// narradora (voz do próprio navegador)
function narrar(texto) {
  if (!("speechSynthesis" in window)) return toast(texto);
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); return toast("Narração parada"); }
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = "pt-BR";
  u.voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-") === "pt-BR") || null;
  speechSynthesis.speak(u);
  toast("🔊 " + texto.slice(0, 120));
}

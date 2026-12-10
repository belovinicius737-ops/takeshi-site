const rota = () => location.hash.slice(1) || "home";
function render(manter) {
  const r = rota(), y = scrollY;
  const perfil = r.startsWith("m-");
  const nome = perfil ? "perfil" : Views[r] ? r : "home";
  $("#app").innerHTML = `<div class="${manter ? "" : "view"}">${Views[nome](r.slice(2))}</div>`;
  vestir();
  $$("#nav a").forEach((a) => (a.getAttribute("href") === "#" + (perfil ? "membros" : nome) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  scrollTo({ top: manter ? y : 0, behavior: "instant" });
  if (nome === "membros") filtros();
  if (nome === "bot") terminal();
  if (nome === "comandos") $("#qc").oninput = (e) => ($("#lc").innerHTML = linhasCmd(COMANDOS.filter(([c, d]) => (c + d).toLowerCase().includes(e.target.value.toLowerCase()))));
  if (nome === "config") ligarConfig();
}
function vestir() {
  const s = Dados.atual.site, m = rota().startsWith("m-") && Dados.atual.members.find((x) => x.id === rota().slice(2));
  Fundo.aplicar((m && m.fundo) || guardado("hub-fundo") || s.fundo, guardado("hub-tema") || s.tema, imgOk(s.imagem) ? s.imagem : "");
}
function aparencia() {
  const s = Dados.atual.site, atualF = guardado("hub-fundo") || s.fundo, atualT = guardado("hub-tema") || s.tema;
  modal(`<h3>Aparência</h3><p class="mini-t">Plano de fundo</p><div class="row">${Object.entries(FUNDOS).filter(([k]) => k !== "imagem" || s.imagem).map(([k, n]) => `<button class="chip" data-fundo="${k}" aria-pressed="${k === atualF}">${n}</button>`).join("")}</div>
<p class="mini-t">Cores</p><div class="row">${Object.entries(TEMAS).map(([k, c]) => `<button class="chip" data-tema="${k}" aria-pressed="${k === atualT}" style="border-color:${c[0]}">${k}</button>`).join("")}</div><p class="mini-t">Vale só para este aparelho. Para mudar para todos, use Configurar.</p>`);
}
function filtros() {
  const aplicar = () => {
    const q = $("#q").value.toLowerCase(), c = $("#fc").value, t = $("#ft").value;
    const ms = Dados.atual.members.filter((m) => `${m.nome} ${m.bio} ${m.tags.join(" ")}`.toLowerCase().includes(q) && (!c || m.cargo === c) && (!t || m.tags.includes(t)));
    $("#grade").innerHTML = ms.map(cartao).join("") || "<p>Ninguém encontrado.</p>";
  };
  $("#q").oninput = $("#fc").onchange = $("#ft").onchange = aplicar;
}
function simular(cmd) {
  const s = $("#saida"), [c, ...r] = cmd.trim().slice(1).split(/\s+/), arg = r.join(" ");
  const nomes = Dados.atual.members.map((m) => m.nome);
  const resposta = !/^[\/!]/.test(cmd.trim()) ? "Comandos começam com / (ou !)." :
    c === "ping" ? "🏓 Pong! (simulado)" : c === "portfolio" ? (arg ? `✅ Portfólio de ${arg} publicado! (no grupo, responda uma foto)` : "⚠️ Diga o nome: /portfolio Maria") :
    c === "portfolios" ? nomes.join("\n") : c === "status" ? "✅ Status atualizado (simulado)" : c === "menu" ? COMANDOS.map((x) => x[0]).join("\n") : "Comando não reconhecido. Veja a aba Comandos.";
  s.insertAdjacentHTML("beforeend", `<div class="eu">$ ${esc(cmd)}</div><div>${esc(resposta)}</div>`);
  s.scrollTop = s.scrollHeight;
}
function terminal() {
  $("#cli").onsubmit = (e) => { e.preventDefault(); const i = $("#cmdIn"); if (i.value.trim()) simular(i.value); i.value = ""; };
}
function busca() {
  const itens = [...["home|Início", "membros|Membros", "galeria|Galeria", "bot|Bot Takeshi", "comandos|Comandos", "faq|FAQ", "config|Configurar"].map((x) => x.split("|")), ...Dados.atual.members.map((m) => ["m-" + m.id, m.nome])];
  const lista = (q = "") => itens.filter(([, n]) => n.toLowerCase().includes(q.toLowerCase())).map(([h, n]) => `<a class="res" href="#${esc(h)}" data-ir>${esc(n)}</a>`).join("");
  modal(`<input id="bq" placeholder="Ir para…" aria-label="Busca rápida"><div id="br">${lista()}</div>`);
  $("#bq").oninput = (e) => ($("#br").innerHTML = lista(e.target.value));
  $("#bq").focus();
}
const textoNarracao = (id) => {
  const { site, members } = Dados.atual, m = members.find((x) => x.id === id);
  if (m) return `Com vocês, ${m.nome}, ${m.cargo || "membro"} do grupo. ${m.bio || ""} ${m.campos.map((c) => `${c.chave}: ${c.valor}.`).join(" ")}`;
  return `Bem-vindo ao ${site.nome}. ${site.slogan}. Temos ${members.length} portfólios. No comando: ${members.filter((x) => x.adm).map((x) => x.nome).join(", ") || "ninguém ainda"}.`;
};
let slides = 0;
function apresentar() {
  const f = todasFotos(); let i = 0;
  const mostra = () => modal(`<img src="${esc(f[i % f.length].src)}" alt=""><h3>${esc(f[i % f.length].m.nome)}</h3>`);
  mostra(); clearInterval(slides); slides = setInterval(() => { i++; mostra(); }, 3000);
}
document.addEventListener("click", (e) => {
  const el = (s) => e.target.closest(s);
  let a;
  if (el("[data-fechar]")) return fechar();
  if (el("[data-ir]")) return fechar();
  if ((a = el("[data-zoom]"))) return modal(`<img src="${esc(a.dataset.zoom)}" alt="Foto ampliada">`);
  if ((a = el("[data-copiar]"))) return copiar(a.dataset.copiar);
  if ((a = el("[data-narrar]"))) return narrar(textoNarracao(a.dataset.narrar));
  if (el("[data-semlink]")) return modal(`<h3>Link ainda não configurado</h3><p>Um admin pode usar <b>/hublink</b> no grupo ou colar o convite em Configurar.</p>`);
  if (el("[data-sortear]")) { const ms = Dados.atual.members; $("#sorte").textContent = ms.length ? ms[Math.floor(Math.random() * ms.length)].nome : "Sem membros"; return; }
  if ((a = el("[data-sim]"))) return simular(a.dataset.sim);
  if (el("[data-slides]")) return apresentar();
  if ((a = el("[data-aba]"))) { aba = a.dataset.aba; return render(true); }
  if (el("[data-limparfotos]")) { Object.assign(Dados.atual.site, { imagem: "", capa: "", fundo: "mar" }); mudou(); render(true); return toast("Fotos do site removidas"); }
  if ((a = el("[data-modelo]"))) { provisorio = a.dataset.modelo; return render(true); }
  if ((a = el("[data-salvarmodelo]"))) { Dados.atual.members.find((m) => m.id === a.dataset.salvarmodelo).modelo = provisorio; provisorio = null; mudou(); render(true); return toast("Guardado. Publique em Configurar."); }
  if ((a = el("[data-fundo]"))) { guardar("hub-fundo", a.dataset.fundo); vestir(); return aparencia(); }
  if ((a = el("[data-tema]"))) { guardar("hub-tema", a.dataset.tema); vestir(); return aparencia(); }
  if ((a = el("[data-tocar]"))) return tocar(a.dataset.tocar);
  if ((a = el("[data-rolar]"))) return $(`[data-parte="${a.dataset.rolar}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  if ((a = el("[data-editar]"))) return void setTimeout(() => formMembro(a.dataset.editar), 50);
  if ((a = el("[data-form]"))) return formMembro(a.dataset.form);
  if ((a = el("[data-apagar]"))) return confirmar("Apagar este portfólio?", () => { Dados.atual.members = Dados.atual.members.filter((m) => m.id !== a.dataset.apagar); mudou(); render(true); });
  if ((a = el("[data-sobe]"))) { const i = +a.dataset.sobe, ms = Dados.atual.members; if (i > 0) { [ms[i - 1], ms[i]] = [ms[i], ms[i - 1]]; mudou(); render(true); } return; }
  if (el("[data-exportar]")) return copiar(JSON.stringify(Dados.atual, null, 2));
  if (el("[data-descartar]")) return confirmar("Descartar as mudanças não publicadas?", () => { semRascunho(); Dados.rascunho = false; Dados.texto = ""; Dados.atual = structuredClone(EXEMPLO); Dados.carregar().then(() => render(true)); });
  if (el("[data-importar]")) {
    modal(`<h3>Importar JSON</h3><textarea id="imp" rows="8" aria-label="JSON"></textarea><p><button class="btn s" id="impok">Importar</button></p>`);
    $("#impok").onclick = () => { try { Dados.atual = Dados.normalizar(JSON.parse($("#imp").value)); mudou(); fechar(); render(true); toast("Importado"); } catch { toast("JSON inválido"); } };
  }
});
$("#modal").addEventListener("close", () => clearInterval(slides));
$("#abrirBusca").onclick = busca;
$("#aparencia").onclick = aparencia;
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); busca(); }
});
addEventListener("hashchange", () => { provisorio = null; fechar(); render(); });

async function sincronizar(primeira) {
  const novo = await Dados.carregar();
  $("#status").textContent = Dados.rascunho ? "● rascunho não publicado" : Dados.atual.members.some((m) => !m.exemplo) ? "● ligado aos dados" : "modo exemplo";
  const ocupado = $("#modal").open || ["config", "bot"].includes(rota()) || document.activeElement?.matches("input,textarea,select");
  if (novo && (primeira || !ocupado)) { render(true); if (!primeira) toast("Site atualizado pelo bot"); }
}
render();
sincronizar(true).finally(() => $("#loader").classList.add("fim"));
setInterval(sincronizar, 8000);

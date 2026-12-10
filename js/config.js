// Painel em abas: edita um rascunho (guardado neste navegador) e publica pelo server.js
const TIPOS = ["texto", "lista", "skills", "projetos", "timeline", "frase", "galeria"];
const FONTES = { "": "a do modelo", "Montserrat": "Moderna", "Playfair Display": "Elegante", "Special Elite": "Máquina de escrever", "Poppins": "Redonda" };
const campo = (nome, rot, valor, extra = "") => `<label ${extra.includes("g12") ? 'class="g12"' : ""}>${rot}<input name="${nome}" value="${esc(valor)}" ${extra}></label>`;
const area = (nome, rot, valor) => `<label class="g12">${rot}<textarea name="${nome}" rows="3">${esc(valor)}</textarea></label>`;
const linhas = (t) => t.split("\n").map((x) => x.trim()).filter(Boolean);
const lista = (t) => t.split(",").map((x) => x.trim()).filter(Boolean);
const opcoes = (o, atual) => Object.entries(o).map(([v, n]) => `<option value="${esc(v)}" ${v === atual ? "selected" : ""}>${esc(n)}</option>`).join("");
const mudou = () => { Dados.rascunho = true; try { localStorage.setItem("hub-rascunho", JSON.stringify(Dados.atual)); } catch { toast("Muitas fotos para guardar no navegador: publique antes de fechar."); } };
const semRascunho = () => { try { localStorage.removeItem("hub-rascunho"); } catch {} };
try { const r = localStorage.getItem("hub-rascunho"); if (r) { Dados.atual = Dados.normalizar(JSON.parse(r)); Dados.rascunho = true; } } catch {}

let aba = "site";
Views.config = () => {
  const { site: s, members: ms } = Dados.atual;
  const paineis = {
    site: `<form class="card form" id="fsite">${campo("nome", "Nome do site", s.nome)}${campo("slogan", "Slogan", s.slogan)}${campo("link", "Link do grupo", s.link, 'g12 placeholder="https://chat.whatsapp.com/…"')}${area("sobre", "Apresentação", s.sobre)}<div class="g12"><button class="btn s">Aplicar</button></div></form>`,
    aparencia: `<form class="card form" id="fsite"><label>Cores<select name="tema">${opcoes(Object.fromEntries(Object.keys(TEMAS).map((k) => [k, k])), s.tema || "vinho")}</select></label><label>Plano de fundo<select name="fundo">${opcoes(FUNDOS, s.fundo || "mar")}</select></label>
<label class="g12">Foto de fundo do site<input type="file" name="arqFundo" accept="image/*"></label><label class="g12">Foto da capa inicial<input type="file" name="arqCapaSite" accept="image/*"></label><div class="g12 row"><button class="btn s">Aplicar</button><button type="button" class="btn f s" data-limparfotos>Remover fotos do site</button></div></form>`,
    membros: `<div class="card">${ms.map((m, i) => `<div class="cmd"><span class="mf" style="--cor:${corOk(m.cor)}">${foto(m)}</span><div><b>${esc(m.nome)}</b><small>${esc(m.cargo)} · modelo ${esc(MODELOS[m.modelo] || "Vinho")}</small></div><div class="row" style="flex:0 0 auto"><button class="btn f s" data-sobe="${i}" aria-label="Subir ${esc(m.nome)}">↑</button><button class="btn c s" data-form="${esc(m.id)}">Editar</button><button class="btn f s" data-apagar="${esc(m.id)}">Apagar</button></div></div>`).join("")}<p><button class="btn s" data-form="">+ Novo membro</button></p></div>`,
    publicar: `<div class="card vinho"><h3>Publicar para todos</h3><p>Com o site aberto pelo Termux, digite a senha mostrada no server.js.</p><form id="fpub" class="row"><input type="password" name="senha" placeholder="Senha do painel" aria-label="Senha do painel" style="width:220px" required><button class="btn c s">Publicar</button></form><p>No Netlify ou GitHub Pages, copie os dados para api/members.json.</p><div class="row"><button class="btn f s" data-exportar>Copiar JSON</button><button class="btn f s" data-importar>Importar JSON</button><button class="btn f s" data-descartar>Descartar mudanças</button></div></div>`,
  };
  return `<section>${titulo("painel", "Configurar", Dados.rascunho ? "<b>Há mudanças guardadas só neste navegador.</b> Publique para todos verem." : "Escolha uma aba.")}
<div class="abas">${[["site", "Site"], ["aparencia", "Aparência"], ["membros", "Membros e fichas"], ["publicar", "Publicar"]].map(([k, n]) => `<button class="chip" data-aba="${k}" aria-pressed="${k === aba}">${n}</button>`).join("")}</div>${paineis[aba]}</section>`;
};

const reduzir = (arq, lado = 1000) => new Promise((ok, erro) => {
  const img = new Image(), url = URL.createObjectURL(arq);
  img.onload = () => { const k = Math.min(1, lado / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8)); };
  img.onerror = () => erro(new Error("Imagem inválida"));
  img.src = url;
});

const ESPACOS = { foto: "Foto de perfil", capa: "Capa", 0: "Foto grande", 1: "Destaque 1", 2: "Destaque 2", 3: "Destaque 3", 4: "Extra 1", 5: "Extra 2", 6: "Extra 3", fundoFoto: "Fundo da ficha" };
const CORES = { fundo: ["Fundo", "#160a0d"], painel: ["Painéis", "#2a0d12"], destaque: ["Destaque", "#a3202c"], texto: ["Texto", "#f4e6cb"] };

function formMembro(id) {
  const m = structuredClone(Dados.atual.members.find((x) => x.id === id) || { id: "", nome: "", tags: [], links: [], campos: [], secoes: [] });
  const imagens = Object.fromEntries(Object.keys(ESPACOS).map((k) => [k, /^\d$/.test(k) ? m.slots?.[k] : m[k]]));
  let galeria = [...galeriaDe(m)];
  const mini = (u) => (imgOk(u) ? `<img src="${esc(u)}" alt="">` : "<span>vazio</span>");
  const espaco = ([k, n]) => `<div class="espaco"><div class="previa" data-previa="${k}">${mini(imagens[k])}</div><label>${n}<input type="file" data-espaco="${k}" accept="image/*"></label><button type="button" class="btn f s" data-limpa="${k}">Remover</button></div>`;
  const secaoForm = (s) => `<fieldset class="g12 form bloco"><legend>Seção</legend><label>Título<input class="st" value="${esc(s.titulo)}"></label><label>Tipo<select class="sp">${TIPOS.filter((t) => t !== "galeria").map((t) => `<option ${t === s.tipo ? "selected" : ""}>${t}</option>`).join("")}</select></label><label class="g12">Um item por linha<textarea class="si" rows="3">${esc(s.itens.join("\n"))}</textarea></label><button type="button" class="btn f s" data-tira>Remover seção</button></fieldset>`;
  const ABAS = {
    Básico: `${campo("nome", "Nome", m.nome, "required")}${campo("cargo", "Cargo", m.cargo)}${area("bio", "Bio curta", m.bio)}${area("historia", "Biografia completa", m.historia)}${campo("tags", "Tags (vírgulas)", m.tags.join(", "), "g12")}
<label>Status<select name="status">${opcoes({ "": "não mostrar", online: "online", ausente: "ausente", offline: "offline" }, m.status || "")}</select></label><label class="row" style="display:flex"><input type="checkbox" name="adm" ${m.adm ? "checked" : ""}> É admin</label>`,
    Design: `<div class="g12 modelos-grade">${Object.entries(MODELOS).map(([k, n]) => `<label class="opc"><input type="radio" name="modelo" value="${k}" ${k === (m.modelo || "vinho") ? "checked" : ""}><span class="amostra a-${k}"></span>${n}</label>`).join("")}</div>
<label>Fonte dos títulos<select name="fonte">${opcoes(FONTES, m.fonte || "")}</select></label><label>Animação de fundo<select name="fundo">${opcoes({ "": "a do site", mar: "Mar", estrelas: "Estrelas", brasas: "Brasas", liso: "Liso" }, m.fundo || "")}</select></label>
<label class="g12 row" style="display:flex"><input type="checkbox" name="usaCores" ${m.cores ? "checked" : ""}> Usar minhas cores</label>${Object.entries(CORES).map(([k, [n, p]]) => `<label>${n}<input type="color" name="c_${k}" value="${/^#[0-9a-f]{6}$/i.test(m.cores?.[k] || "") ? m.cores[k] : p}"></label>`).join("")}<label>Cor do cartão na lista<input type="color" name="cor" value="${corOk(m.cor)}"></label>`,
    Fotos: `<div class="g12 espacos">${Object.entries(ESPACOS).sort(([a], [b]) => (a === "foto" ? -1 : b === "foto" ? 1 : 0)).map(espaco).join("")}</div>${campo("legendas", "Legendas dos 3 destaques (vírgulas)", (m.legendas || []).join(", "), "g12")}<label class="g12">Adicionar à galeria<input type="file" name="arqGal" accept="image/*" multiple></label><div class="g12 mini" id="gal"></div>`,
    Dados: Object.entries(FICHA).map(([k, r]) => campo("f_" + k, r, m.ficha?.[k])).join("") + campo("f_frase", "Frase marcante", m.ficha?.frase, "g12") + area("campos", "Campos livres: Nome do campo | valor", m.campos.map((c) => `${c.chave} | ${c.valor}`).join("\n")),
    Redes: REDES.map((r) => campo("r_" + r, r, m.links.find((l) => l.tipo === r)?.url, 'placeholder="https://"')).join("") + area("links", "Outros: Nome | https://…", m.links.filter((l) => !REDES.includes(l.tipo)).map((l) => `${l.tipo} | ${l.url}`).join("\n")),
    "Música e gostos": area("musicas", "Músicas: Música | Artista | link", (m.musicas || []).map((x) => [x.titulo, x.artista, x.url].join(" | ")).join("\n")) + campo("gosta", "Curte (vírgulas)", (m.gosta || []).join(", "), "g12") + campo("naoGosta", "Não curte (vírgulas)", (m.naoGosta || []).join(", "), "g12") + campo("hobbies", "Hobbies (vírgulas)", (m.hobbies || []).join(", "), "g12") + area("tracos", "Personalidade: Zoeira:90", (m.tracos || []).join("\n")) + area("conquistas", "Conquistas, uma por linha", (m.conquistas || []).join("\n")) + area("depoimentos", "Depoimentos: Quem | texto", (m.depoimentos || []).join("\n")) + campo("amigos", "Amigos (nomes, vírgulas)", (m.amigos || []).join(", "), "g12"),
    Seções: `<div class="g12 form" id="blocos">${m.secoes.filter((s) => s.tipo !== "galeria").map(secaoForm).join("")}</div><button type="button" class="btn f s" id="mais">+ Seção</button>`,
  };
  modal(`<h3>${id ? "Editar" : "Nova"} ficha</h3><form id="fm" novalidate><div class="abas">${Object.keys(ABAS).map((n, i) => `<button type="button" class="chip" data-guia="${i}" aria-pressed="${!i}">${n}</button>`).join("")}</div>${Object.values(ABAS).map((h, i) => `<div class="form guia" ${i ? "hidden" : ""}>${h}</div>`).join("")}<p><button class="btn">Guardar ficha</button></p></form>`);
  const verGaleria = () => ($("#gal").innerHTML = galeria.map((u, i) => `<button type="button" data-fora="${i}" aria-label="Remover foto"><img src="${esc(u)}" alt=""><small>remover ✕</small></button>`).join(""));
  verGaleria();
  const fm = $("#fm");
  $("#mais").onclick = () => $("#blocos").insertAdjacentHTML("beforeend", secaoForm({ titulo: "", tipo: "texto", itens: [] }));
  fm.onclick = (e) => {
    let a;
    if ((a = e.target.closest("[data-guia]"))) { $$(".guia", fm).forEach((g, i) => (g.hidden = i !== +a.dataset.guia)); $$("[data-guia]", fm).forEach((b) => b.setAttribute("aria-pressed", b === a)); }
    if ((a = e.target.closest("[data-limpa]"))) { const k = a.dataset.limpa; imagens[k] = ""; $(`[data-espaco="${k}"]`, fm).value = ""; $(`[data-previa="${k}"]`, fm).innerHTML = mini(""); }
    if ((a = e.target.closest("[data-fora]"))) { galeria.splice(+a.dataset.fora, 1); verGaleria(); }
    e.target.closest("[data-tira]")?.closest(".bloco").remove();
  };
  fm.onchange = async (e) => {
    const el = e.target;
    try {
      if (el.dataset.espaco && el.files[0]) { const k = el.dataset.espaco; imagens[k] = await reduzir(el.files[0], k === "foto" ? 800 : 1400); $(`[data-previa="${k}"]`, fm).innerHTML = mini(imagens[k]); }
      if (el.name === "arqGal") { for (const a of el.files) galeria.push(await reduzir(a)); el.value = ""; verGaleria(); }
    } catch (erro) { toast(erro.message); }
  };
  fm.onsubmit = (e) => {
    e.preventDefault();
    const f = fm.elements, par = (t) => linhas(t).map((l) => { const [a, ...b] = l.split("|"); return [a.trim(), b.join("|").trim()]; }).filter(([a, b]) => a && b);
    if (!f.nome.value.trim()) return toast("Falta o nome (aba Básico).");
    const antiga = m.secoes.find((s) => s.tipo === "galeria");
    const secoes = $$(".bloco", fm).map((b) => ({ titulo: $(".st", b).value.trim() || "Seção", tipo: $(".sp", b).value, itens: linhas($(".si", b).value) }));
    if (galeria.length) secoes.push({ titulo: antiga?.titulo || "Galeria", tipo: "galeria", itens: galeria });
    Object.assign(m, { nome: f.nome.value.trim(), cargo: f.cargo.value.trim(), bio: f.bio.value.trim(), historia: f.historia.value.trim(), status: f.status.value, adm: f.adm.checked, exemplo: false, tags: lista(f.tags.value),
      modelo: f.modelo.value, fonte: f.fonte.value, fundo: f.fundo.value, cor: f.cor.value, cores: f.usaCores.checked ? Object.fromEntries(Object.keys(CORES).map((k) => [k, f["c_" + k].value])) : null,
      foto: imagens.foto || "", capa: imagens.capa || "", fundoFoto: imagens.fundoFoto || "", slots: Object.fromEntries(Object.entries(imagens).filter(([k, v]) => /^\d$/.test(k) && v)), legendas: lista(f.legendas.value),
      ficha: Object.fromEntries([...Object.keys(FICHA), "frase"].map((k) => [k, f["f_" + k].value.trim()])), campos: par(f.campos.value).map(([chave, valor]) => ({ chave, valor })),
      links: [...REDES.map((r) => ({ tipo: r, url: f["r_" + r].value.trim() })).filter((l) => l.url), ...par(f.links.value).map(([tipo, url]) => ({ tipo, url }))],
      musicas: linhas(f.musicas.value).map((l) => { const [titulo, artista = "", url = ""] = l.split("|").map((x) => x.trim()); return { titulo, artista, url }; }),
      gosta: lista(f.gosta.value), naoGosta: lista(f.naoGosta.value), hobbies: lista(f.hobbies.value), amigos: lista(f.amigos.value), tracos: linhas(f.tracos.value), conquistas: linhas(f.conquistas.value), depoimentos: linhas(f.depoimentos.value), secoes });
    const ms = Dados.atual.members;
    if (!m.id) { m.id = slug(m.nome); while (ms.some((x) => x.id === m.id)) m.id += "-2"; ms.push(m); }
    else ms[ms.findIndex((x) => x.id === m.id)] = m;
    mudou(); fechar(); render(true); toast("Ficha guardada. Falta publicar.");
  };
}

function ligarConfig() {
  if ($("#fsite")) $("#fsite").onsubmit = async (e) => {
    e.preventDefault();
    const { arqFundo, arqCapaSite, ...campos } = Object.fromEntries(new FormData(e.target));
    const site = Dados.atual.site;
    Object.assign(site, campos);
    try {
      if (arqFundo?.size) { site.imagem = await reduzir(arqFundo, 1920); site.fundo = "imagem"; }
      if (arqCapaSite?.size) site.capa = await reduzir(arqCapaSite, 1600);
    } catch (erro) { return toast(erro.message); }
    if (campos.tema) { guardar("hub-tema", ""); guardar("hub-fundo", ""); }
    mudou(); render(true); toast("Aplicado");
  };
  if ($("#fpub")) $("#fpub").onsubmit = async (e) => {
    e.preventDefault();
    try { await Dados.salvar(e.target.senha.value); semRascunho(); render(true); toast("Publicado!"); }
    catch (erro) { toast(erro.message); }
  };
}

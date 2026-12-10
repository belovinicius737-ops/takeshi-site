// Fichas completas em três modelos, todos alimentados pelos mesmos dados
const MODELOS = { vinho: "Vinho", perfil: "Perfil", vidro: "Vidro" };
const FICHA = { apelido: "Apelido", pronome: "Pronome", idade: "Idade", aniversario: "Aniversário", cidade: "Cidade", signo: "Signo", desde: "No grupo desde", comida: "Comida", filme: "Filme ou série", jogo: "Jogo", time: "Time", cor: "Cor favorita" };
const REDES = ["WhatsApp", "Telegram", "Instagram", "TikTok", "YouTube", "X", "Discord", "Spotify", "GitHub", "Site"];

function secao(m, s) {
  const it = s.itens;
  if (s.tipo === "lista") return `<ul>${it.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  if (s.tipo === "skills") return it.map((x) => { const [n, v] = x.split(":"); const p = Math.max(0, Math.min(100, parseInt(v) || 0)); return `<div>${esc(n)} <small style="float:right">${p}%</small><div class="barra"><i style="width:${p}%"></i></div></div>`; }).join("");
  if (s.tipo === "projetos") return it.map((x) => { const [n, d, u] = x.split("|").map((y) => y.trim()); return `<p><b>${esc(n)}</b><br>${esc(d)}${linkOk(u) ? ` <a href="${esc(u)}" target="_blank" rel="noopener">abrir ↗</a>` : ""}</p>`; }).join("");
  if (s.tipo === "timeline") return `<dl>${it.map((x) => { const [a, ...b] = x.split("|"); return `<dt>${esc(a)}</dt><dd>${esc(b.join("|"))}</dd>`; }).join("")}</dl>`;
  if (s.tipo === "galeria") return `<div class="mini">${it.filter(imgOk).map((x) => `<button data-zoom="${esc(x)}"><img src="${esc(x)}" alt="Foto de ${esc(m.nome)}"></button>`).join("")}</div>`;
  if (s.tipo === "frase") return `<p class="frase">“${esc(it.join(" "))}”</p>`;
  return `<p>${esc(it.join("\n"))}</p>`;
}

const bloco = (cls, rot, html) => (html ? `<div class="card ${cls}"><span class="rot">${rot}</span>${html}</div>` : "");
function partes(m) {
  const f = m.ficha || {}, ms = Dados.atual.members;
  const dados = [...Object.entries(FICHA).filter(([k]) => f[k]).map(([k, r]) => [r, f[k]]), ...m.campos.map((c) => [c.chave, c.valor])];
  const amigos = (m.amigos || []).map((n) => ms.find((x) => x.id === slug(n))).filter(Boolean);
  const chips = (l) => (l?.length ? `<div class="row">${l.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : "");
  return {
    bio: bloco("g8 bio", "biografia", `<p>${esc(m.bio || "Ainda sem biografia.")}</p>${m.historia ? `<p class="longa">${esc(m.historia)}</p>` : ""}`),
    frase: f.frase ? `<div class="card g4 vinho"><p class="frase">“${esc(f.frase)}”</p></div>` : "",
    dados: bloco("g6", "ficha", dados.length ? `<dl>${dados.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>` : ""),
    redes: bloco("g6", "redes sociais", `<div class="redes">${m.links.filter((l) => linkOk(l.url)).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener"><b>${esc(l.tipo)}</b><span>abrir ↗</span></a>`).join("") || "Nenhuma rede ainda."}</div>`),
    musicas: bloco("g12", "músicas favoritas", (m.musicas || []).length ? `<ol class="faixas">${m.musicas.map((x) => `<li><span class="disco" aria-hidden="true"></span><div><b>${esc(x.titulo)}</b><small>${esc(x.artista)}</small></div>${linkOk(x.url) ? `<button class="btn s" data-tocar="${esc(x.url)}">▶ Ouvir</button>` : ""}</li>`).join("")}</ol>` : ""),
    personalidade: bloco("g6", "personalidade", (m.tracos || []).length ? secao(m, { tipo: "skills", itens: m.tracos }) : ""),
    gostos: bloco("g6", "gostos", (m.gosta?.length || m.naoGosta?.length) ? `<p class="mini-t">Curte</p>${chips(m.gosta) || "—"}<p class="mini-t">Passa longe</p>${chips(m.naoGosta) || "—"}` : ""),
    hobbies: bloco("g6", "hobbies", chips(m.hobbies)),
    conquistas: bloco("g6", "conquistas", (m.conquistas || []).length ? `<ul class="trofeus">${m.conquistas.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""),
    amigos: bloco("g12", "amizades", amigos.length ? `<div class="row">${amigos.map((a) => `<a class="amigo" href="#m-${esc(a.id)}"><span class="mf" style="--cor:${corOk(a.cor)}">${foto(a)}</span>${esc(a.nome)}</a>`).join("")}</div>` : ""),
    extras: m.secoes.map((s) => `<div class="card sec ${["galeria", "frase"].includes(s.tipo) ? "g12" : "g6"}"><h3>${esc(s.titulo)}</h3>${secao(m, s)}</div>`).join(""),
  };
}
const tags = (m) => `<div class="row">${m.tags.map((t) => `<span class="chip">#${esc(t)}</span>`).join("")}</div>`;
const status = (m) => (m.status ? `<span class="chip ponto ${esc(m.status)}">${esc(m.status)}</span>` : "");
const grade = (p, ordem) => `<div class="bento">${ordem.map((k) => p[k]).join("")}</div>`;

const LAYOUTS = {
  // cartaz: nome gigante atrás da foto, tons de vinho e creme
  vinho: (m, p) => `<div class="v-hero">${estrela("width:120px;right:-26px;top:-26px")}<span class="v-fundo" aria-hidden="true">Portfólio</span>
<div class="v-esq"><span class="rot">${esc(m.cargo || "membro")}</span>${status(m)}${tags(m)}</div><div class="v-foto" ${imgOk(m.foto) ? `data-zoom="${esc(m.foto)}"` : ""}>${foto(m)}</div><h1>${esc(m.nome)}</h1></div>
${grade(p, ["bio", "frase", "dados", "personalidade", "musicas", "gostos", "hobbies", "extras", "conquistas", "redes", "amigos"])}`,
  // perfil de rede: topo claro, avatar redondo, blocos escuros
  perfil: (m, p) => `<div class="p-topo">${imgOk(m.capa) ? `<img class="p-capa" src="${esc(m.capa)}" alt="">` : ""}<div class="avatar" ${imgOk(m.foto) ? `data-zoom="${esc(m.foto)}"` : ""}>${foto(m)}</div>
<div class="p-id"><h1>@${esc(slug(m.nome))}</h1><p>${esc(m.nome)} · ${esc(m.cargo || "membro")}</p>${status(m)}${tags(m)}</div></div>
${grade(p, ["bio", "frase", "redes", "dados", "amigos", "musicas", "extras", "personalidade", "gostos", "hobbies", "conquistas"])}`,
  // vidro: barra lateral de ícones e painéis translúcidos
  vidro: (m, p) => `<div class="g-casca"><aside class="g-lado"><span class="g-av">${foto(m)}</span>${[["bio", "☰"], ["dados", "☷"], ["musicas", "♫"], ["redes", "↗"]].map(([k, i]) => `<button data-rolar="${k}" aria-label="Ir para ${k}">${i}</button>`).join("")}</aside>
<div><div class="g-hero"><div><span class="rot">${esc(m.cargo || "membro")}</span><h1>${esc(m.nome)}</h1>${status(m)}${tags(m)}</div><div class="g-foto" ${imgOk(m.foto) ? `data-zoom="${esc(m.foto)}"` : ""}>${foto(m)}</div></div>
${grade(p, ["dados", "redes", "bio", "frase", "musicas", "personalidade", "gostos", "hobbies", "extras", "conquistas", "amigos"])}</div></div>`,
};

let provisorio = null; // modelo que o visitante está experimentando
Views.perfil = (id) => {
  const ms = Dados.atual.members, i = ms.findIndex((m) => m.id === id), m = ms[i];
  if (!m) return `<section>${titulo("404", "Sumiu no mar", "Essa ficha não existe.")}<a class="btn" href="#membros">Ver membros</a></section>`;
  const modelo = LAYOUTS[provisorio] ? provisorio : LAYOUTS[m.modelo] ? m.modelo : "vinho";
  const outro = (n) => ms[(i + n + ms.length) % ms.length];
  const p = partes(m);
  for (const k of ["bio", "dados", "musicas", "redes"]) p[k] = p[k].replace('class="card', `data-parte="${k}" class="card`);
  return `<section class="ficha m-${modelo}" style="${estiloFicha(m)}"><div class="modelos"><span>Modelo da ficha:</span>${Object.entries(MODELOS).map(([k, n]) => `<button class="chip" data-modelo="${k}" aria-pressed="${k === modelo}">${n}</button>`).join("")}
${provisorio && provisorio !== m.modelo ? `<button class="btn s" data-salvarmodelo="${esc(m.id)}">Usar este nesta ficha</button>` : ""}</div>
${LAYOUTS[modelo](m, p)}
<div class="row" style="margin-top:24px">${ms.length > 1 ? `<a class="btn f s" href="#m-${esc(outro(-1).id)}">← ${esc(outro(-1).nome)}</a><a class="btn f s" href="#m-${esc(outro(1).id)}">${esc(outro(1).nome)} →</a>` : ""}
<button class="btn s" data-narrar="${esc(m.id)}">🔊 Narrar ficha</button><button class="btn c s" data-copiar="${esc(location.href)}">Copiar link</button><a class="btn f s" href="#config" data-editar="${esc(m.id)}">Editar ficha</a></div></section>`;
};

// player: incorpora YouTube/Spotify quando o site roda no seu servidor
function tocar(url) {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})/);
  const sp = url.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist)\/(\w+)/);
  const src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : sp ? `https://open.spotify.com/embed/${sp[1]}/${sp[2]}` : "";
  const fora = `<p><a class="btn f s" href="${esc(url)}" target="_blank" rel="noopener">Abrir a música ↗</a></p>`;
  const previa = /claude|anthropic/.test(location.hostname);
  modal(`<h3>Tocando</h3>${src && !previa ? `<iframe src="${src}" title="Player" allow="autoplay; encrypted-media" style="width:100%;height:${yt ? 320 : 152}px;border:0;margin-top:12px"></iframe>` : ""}${fora}`);
}

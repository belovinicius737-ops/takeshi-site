// Cinco modelos extras. Todas as fotos vêm da própria ficha (aba Fotos).
Object.assign(MODELOS, { revista: "Revista", palco: "Palco", cafe: "Café", editorial: "Editorial", bordo: "Bordô" });

const galeriaDe = (m) => m.secoes.filter((s) => s.tipo === "galeria").flatMap((s) => s.itens).filter(imgOk);
// espaço de foto n: usa o escolhido, senão a galeria, senão a foto de perfil
const urlFoto = (m, n) => [m.slots?.[n], galeriaDe(m)[n - 1], n === 0 ? m.capa : "", m.foto].find(imgOk) || "";
const quadro = (m, n, cls = "") => { const u = n === "perfil" ? (imgOk(m.foto) ? m.foto : "") : urlFoto(m, n); return u ? `<button class="q ${cls}" data-zoom="${esc(u)}" aria-label="Ampliar foto"><img src="${esc(u)}" alt=""></button>` : `<span class="q vazio ${cls}">sua foto</span>`; };
const contas = (m) => m.links.filter((l) => linkOk(l.url)).slice(0, 4).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener"><b>${esc(m.ficha?.apelido || m.nome)}</b><small>${esc(l.tipo)}</small></a>`).join("");
const numeros = (m) => `<div class="nums"><span><b>${(m.amigos || []).length}</b>amigos</span><span><b>${galeriaDe(m).length}</b>fotos</span><span><b>${(m.musicas || []).length}</b>músicas</span></div>`;
const acoes = (m) => `<div class="row"><button class="btn s" data-editar="${esc(m.id)}">Editar perfil</button><button class="btn s f" data-copiar="${esc(location.href)}">Compartilhar</button></div>`;
const citacao = (m) => esc(m.ficha?.frase || "Escreva sua frase na aba Dados");
const tocando = (m) => { const x = (m.musicas || [])[0]; return `<div class="fone">${quadro(m, 4)}<b>${esc(x?.titulo || "Sua música")}</b><small>${esc(x?.artista || "adicione na aba Música")}</small><div class="linha-som"><i></i></div><div class="ctrl">⏮ ${x && linkOk(x.url) ? `<button data-tocar="${esc(x.url)}" aria-label="Tocar">▶</button>` : "<span>▶</span>"} ⏭</div></div>`; };
const NAV = [["bio", "Info"], ["musicas", "Playlist"], ["redes", "Contato"], ["dados", "Ficha"]];
const irPara = NAV.map(([k, n]) => `<button data-rolar="${k}">${n}</button>`).join("");
const resto = (p, fora = []) => grade(p, ["bio", "frase", "dados", "musicas", "personalidade", "gostos", "hobbies", "extras", "conquistas", "redes", "amigos"].filter((k) => !fora.includes(k)));

Object.assign(LAYOUTS, {
  revista: (m, p) => `<div class="rv"><div class="rv-topo"><span class="rv-busca">⌕ ${esc(m.nome)}</span><nav>${irPara}</nav></div>
<div class="rv-capa"><div class="rv-minis">${[1, 2, 3].map((n) => quadro(m, n)).join("")}</div>
<div class="rv-txt"><div class="rv-ola"><span class="mf">${foto(m)}</span><b>Bem-vindo<br>de novo!</b></div><h1>${esc(m.nome)}</h1><p>${esc(m.bio)}</p><small>${m.tags.map((t) => "#" + esc(t)).join(" · ")}</small></div>
${quadro(m, 0, "rv-grande")}</div>
<div class="rv-meio"><aside><span class="mf">${foto(m)}</span>${irPara}</aside><div><h2>${esc(m.ficha?.apelido || m.nome.split(" ")[0])}</h2><p>${esc(m.historia || "Conte sua história na aba Básico.")}</p>${quadro(m, 4, "rv-larga")}</div></div>
<div class="rv-balao">${esc(m.nome)}</div></div>${resto(p)}`,

  palco: (m, p) => `<div class="pc"><div class="pc-nav"><span>${esc(m.cargo || "membro")}</span><nav>${irPara}</nav></div>
<div class="pc-hero">${quadro(m, 0)}<h1>${esc(m.nome)}</h1></div>
<div class="pc-tres">${[["Sobre", m.bio], ["Frase", m.ficha?.frase], ["Curte", (m.gosta || []).join(", ")]].map(([t, v]) => `<div><b>${t}</b><p>${esc(v || "—")}</p></div>`).join("")}</div>
${m.links.filter((l) => linkOk(l.url)).slice(0, 3).map((l) => `<a class="pc-link" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.tipo)}<span>›</span></a>`).join("")}
<div class="pc-som">${quadro(m, 1)}${tocando(m)}${quadro(m, 2)}</div>
<div class="pc-fim">${quadro(m, 3)}<div><h2>${esc(m.ficha?.apelido || m.nome)}</h2><p>${esc(m.historia || "Conte sua história na aba Básico.")}</p></div></div></div>${resto(p, ["bio", "frase", "redes"])}`,

  cafe: (m, p) => `<div class="cf"><div class="barra-contas"><a href="#home" aria-label="Início">⌂</a>${contas(m) || "<span><b>Suas redes</b><small>aba Redes</small></span>"}</div>
<div class="cf-capa">${quadro(m, 0, "cf-grande")}${quadro(m, "perfil", "cf-mini")}<h1>${esc(m.nome)}</h1><p>${esc(m.bio)}</p><div class="cf-bolas">${quadro(m, 1)}${quadro(m, 2)}</div></div>
<div class="cf-duo"><div class="cf-card"><div><h3>${esc(m.nome)}</h3>${numeros(m)}<p>${esc(m.cargo || "membro")}</p></div>${acoes(m)}</div>${tocando(m)}</div>
<div class="cf-frase">“${citacao(m)}”</div></div>${resto(p, ["bio", "frase"])}`,

  editorial: (m, p) => `<div class="ed"><div class="ed-hero"><span class="ed-sup">${esc(m.cargo || "membro")}</span><span class="ed-big" aria-hidden="true">PORTFOLIO</span>${quadro(m, "perfil", "ed-foto")}
<div class="ed-lema"><p>${citacao(m)}</p><span class="chip">${esc(m.status || "no grupo")} ✦</span><em>${esc(m.nome)}</em></div><p class="ed-bio">${esc(m.bio)}</p><h1>${esc(m.nome)}</h1></div>
<div class="ed-faixa">Destaques ✦</div><div class="ed-tres">${[1, 2, 3].map((n) => `<figure><figcaption><b>0${n}</b> ${esc(m.legendas?.[n - 1] || "Momento " + n)}</figcaption>${quadro(m, n)}</figure>`).join("")}</div>
<div class="ed-duo"><div><h3>Minha trajetória ✦</h3><ol>${(m.conquistas || []).slice(0, 5).map((c) => `<li>${esc(c)}</li>`).join("") || "<li>Adicione conquistas</li>"}</ol></div><div><h3>Meus talentos ✦</h3><div class="ed-ferr">${(m.hobbies || []).map((h) => `<span>${esc(h)}</span>`).join("") || "<span>Adicione hobbies</span>"}</div></div></div>
<div class="ed-faixa">O que falam de mim ✦</div><div class="ed-tres">${(m.depoimentos || []).slice(0, 3).map((d) => { const [q, ...t] = d.split("|"); return `<blockquote>“${esc(t.join("|").trim())}”<cite>${esc(q.trim())}</cite></blockquote>`; }).join("") || "<blockquote>Peça aos amigos um depoimento (aba Música e gostos).</blockquote>"}</div>
<div class="ed-fim"><h2>Vamos <em>conversar</em></h2><div>${m.links.filter((l) => linkOk(l.url)).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.tipo)} ↗</a>`).join("") || "Adicione suas redes"}</div>${quadro(m, 4)}</div></div>${resto(p, ["frase", "conquistas", "hobbies"])}`,

  bordo: (m, p) => `<div class="bd"><div class="barra-contas"><a href="#home" aria-label="Início">⌂</a>${contas(m) || "<span><b>Suas redes</b><small>aba Redes</small></span>"}</div>
<div class="bd-capa">${quadro(m, 0, "cf-grande")}${quadro(m, "perfil", "cf-mini")}<div class="bd-sobre"><div class="cf-bolas">${[1, 2, 3].map((n) => quadro(m, n)).join("")}</div><div><h1>${esc(m.nome)}</h1><p>${esc(m.bio)}</p></div></div></div>
<div class="bd-duo">${quadro(m, 4, "bd-retrato")}<div class="bd-perfil"><div><span class="mf">${foto(m)}</span><b>${esc(slug(m.nome))}</b>${numeros(m)}<p>${esc(m.ficha?.apelido || m.cargo || "")}</p></div>${acoes(m)}</div></div>
<div class="bd-duo"><div class="bd-grade">${quadro(m, 5)}${quadro(m, 6)}${quadro(m, 1)}</div><div class="bd-cartao"><span class="mf">${foto(m)}</span><h3>${esc(m.nome)}</h3><p>${esc(m.historia || m.bio)}</p></div></div></div>${resto(p, ["bio"])}`,
});

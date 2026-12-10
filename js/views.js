const foto = (m) => (imgOk(m.foto) ? `<img src="${esc(m.foto)}" alt="Foto de ${esc(m.nome)}" loading="lazy">` : `<span class="ini">${esc(m.nome[0])}</span>`);
const cartao = (m) => `<a class="mc" href="#m-${esc(m.id)}" style="--cor:${corOk(m.cor)}">
<div class="foto">${foto(m)}</div>${m.adm ? '<span class="selo adm">ADM</span>' : ""}${m.status ? `<span class="selo on ponto ${esc(m.status)}">${esc(m.status)}</span>` : ""}
<div class="info"><span class="cargo">${esc(m.cargo || "membro")}</span><h3>${esc(m.nome)}</h3><p>${esc(m.bio)}</p></div></a>`;
const titulo = (rot, h, sub) => `<span class="rot">${rot}</span><h2>${h}</h2><p class="sub">${sub}</p>`;
const botaoGrupo = (s) => (/^https:\/\/chat\.whatsapp\.com\//.test(s.link) ? `<a class="btn c" href="${esc(s.link)}" target="_blank" rel="noopener">Entrar no grupo ↗</a>` : `<button class="btn c" data-semlink>Entrar no grupo</button>`);
const todasFotos = () => Dados.atual.members.flatMap((m) => [m.foto, ...m.secoes.filter((s) => s.tipo === "galeria").flatMap((s) => s.itens)].filter(imgOk).map((src) => ({ src, m })));

const COMANDOS = [
  ["/portfolio Nome", "Responda uma foto: cria ou atualiza o portfólio no site.", "destaque"],
  ["/bio Nome | texto", "Muda a bio."], ["/cargo Nome | função", "Muda o cargo."], ["/tag Nome | memes, jogos", "Define as tags."],
  ["/rede Nome | Instagram | https://…", "Adiciona um link (WhatsApp, Telegram, Instagram…)."],
  ["/campo Nome | Signo | Leão", "Campo livre: qualquer informação."],
  ["/secao Nome | Hobbies | lista | skate; violão", "Seção livre: texto, lista, skills, projetos, timeline ou frase."],
  ["/fotoextra Nome", "Responda uma foto: entra na galeria da pessoa."],
  ["/ficha Nome | signo | Leão", "Dados da ficha: apelido, pronome, idade, aniversario, cidade, signo, desde, comida, filme, jogo, time, cor, frase."],
  ["/historia Nome | texto", "Biografia longa."], ["/musica Nome | Música | Artista | link", "Adiciona uma música favorita (link opcional)."],
  ["/gosta Nome | a, b", "O que a pessoa curte."], ["/naogosta Nome | a, b", "O que ela evita."], ["/hobbies Nome | a, b", "Hobbies."],
  ["/traco Nome | Zoeira | 90", "Barra de personalidade."], ["/conquista Nome | texto", "Adiciona uma conquista."], ["/amigos Nome | Ana, Leo", "Liga fichas de amigos."],
  ["/modelo Nome | vinho", "Design: vinho, perfil, vidro, revista, palco, cafe, editorial ou bordo."], ["/foto Nome | 1", "Responda uma foto: vai para o espaço 0 a 6, capa ou fundo."], ["/cor Nome | destaque | #ff0000", "Cores da ficha: fundo, painel, destaque ou texto."], ["/depoimento Nome | texto", "Deixa um depoimento na ficha."], ["/fundo Nome | mar", "Fundo da ficha: mar, estrelas, brasas ou liso."], ["/capa Nome", "Responda uma foto: vira a capa."],
  ["/status Nome | online", "online, ausente ou offline."], ["/delportfolio Nome", "Apaga o portfólio e as fotos."],
  ["/portfolios", "Lista quem já tem portfólio."], ["/hublink", "Admin: envia o link do grupo para o site."],
  ["/hubnome Novo nome", "Admin: muda o nome do site."], ["/huburl https://…", "Admin: guarda o endereço público."], ["/hub", "Mostra o endereço do site."],
  ["/ping", "Já vem no Takeshi: testa se o bot está online."], ["/menu", "Já vem no Takeshi: lista os comandos."],
];
const linhasCmd = (lista) => lista.map(([c, d, k]) => `<div class="card cmd ${k || ""}"><div><code>${esc(c)}</code><small>${esc(d)}</small></div><button class="btn f s" data-copiar="${esc(c)}">Copiar</button></div>`).join("");

const Views = {
  home() {
    const { site: s, members: ms } = Dados.atual;
    const adms = ms.filter((m) => m.adm);
    return `<section><div class="hero">${estrela("width:130px;right:-30px;top:-30px")}${estrela("width:70px;left:46%;bottom:14px;animation-duration:15s")}
<div><span class="rot" style="color:var(--cr)">conectado ao bot Takeshi</span><h1>Takeshi<span>Hub</span></h1><p><b>${esc(s.slogan)}.</b> ${esc(s.sobre)}</p>
<div class="row">${botaoGrupo(s)}<a class="btn f" href="#membros">Ver membros</a><button class="btn f" data-narrar>🔊 Narrar</button></div></div><div class="destaques">${imgOk(s.capa) ? `<img class="capa-site" src="${esc(s.capa)}" alt="Capa do grupo">` : ""}<span class="rot" style="color:var(--cr)">a bordo agora</span>${ms.slice(0, 4).map((m) => `<a href="#m-${esc(m.id)}"><span class="mf" style="--cor:${corOk(m.cor)}">${foto(m)}</span><span><b>${esc(m.nome)}</b><br><small>${esc(m.cargo || "membro")}</small></span></a>`).join("")}</div></div>
<div class="fita" aria-hidden="true"><div>${`${esc(s.nome)} ✦ o caos também organiza ✦ responda uma foto com /portfolio ✦ `.repeat(6)}</div></div></section>
<section class="bento">
<div class="card vinho"><span class="num" data-conta="${ms.length}">${ms.length}</span>portfólios</div>
<div class="card"><span class="num" data-conta="${adms.length}">${adms.length}</span>admins</div>
<div class="card"><span class="num" data-conta="${todasFotos().length}">${todasFotos().length}</span>fotos na galeria</div>
<div class="card g8"><span class="rot">como funciona</span><h3>Do WhatsApp direto pro site</h3><p>Alguém responde uma foto com <b>/portfolio Nome</b>. O Takeshi salva a imagem e os dados, e o site atualiza sozinho em poucos segundos.</p><a class="btn s" href="#bot">Testar no terminal</a></div>
<div class="card creme"><span class="rot">sorte do dia</span><h3 id="sorte">Quem é o escolhido?</h3><p>Sorteia alguém do grupo.</p><button class="btn s" data-sortear>Sortear</button></div></section>
<section>${titulo("comando central", "Quem manda aqui", "Os admins que seguram o grupo.")}<div class="membros">${adms.map(cartao).join("") || "<p>Nenhum admin cadastrado.</p>"}</div></section>`;
  },
  membros() {
    const ms = Dados.atual.members;
    const unicos = (v) => [...new Set(v.filter(Boolean))].map((x) => `<option>${esc(x)}</option>`).join("");
    return `<section>${titulo("a galera", "Membros", "Toque num cartão para abrir o portfólio completo.")}
<div class="filtros"><input id="q" type="search" placeholder="Buscar por nome, bio ou tag" aria-label="Buscar"><select id="fc" aria-label="Cargo"><option value="">Todos os cargos</option>${unicos(ms.map((m) => m.cargo))}</select><select id="ft" aria-label="Tag"><option value="">Todas as tags</option>${unicos(ms.flatMap((m) => m.tags))}</select></div>
<div class="membros" id="grade">${ms.map(cartao).join("")}</div></section>`;
  },
  galeria() {
    const f = todasFotos();
    return `<section>${titulo("arquivo", "Galeria", "Todas as fotos dos portfólios.")}${f.length ? `<div class="row" style="margin-bottom:18px"><button class="btn s" data-slides>▶ Apresentação</button></div><div class="mosaico">${f.map(({ src, m }) => `<button data-zoom="${esc(src)}"><img src="${esc(src)}" alt="Foto de ${esc(m.nome)}" loading="lazy"></button>`).join("")}</div>` : `<div class="card destaque"><h3>Ainda sem fotos</h3><p>Responda uma foto no grupo com <b>/portfolio Nome</b> e ela aparece aqui.</p></div>`}</section>`;
  },
  bot() {
    return `<section>${titulo("rodando no Termux", "Bot Takeshi", "Um bot de WhatsApp em Node.js que roda no próprio celular. Aqui ele também alimenta o site.")}
<div class="bento"><div class="g8 term"><header>takeshi@termux · simulação, nada é enviado</header><div class="saida" id="saida" aria-live="polite">Digite um comando ou toque num botão.\n</div>
<form id="cli"><input id="cmdIn" aria-label="Comando" placeholder="/portfolio Maria" autocomplete="off"><button class="btn s">Enviar</button></form></div>
<div class="card vinho"><span class="rot" style="color:var(--cr)">atalhos</span><div class="row">${["/portfolio Maria", "/ping", "/status Maria | online", "/portfolios", "/menu"].map((c) => `<button class="chip" data-sim="${esc(c)}">${esc(c)}</button>`).join("")}</div>
<p>Instalação resumida:</p><dl><dt>1</dt><dd>pkg install nodejs-lts git</dd><dt>2</dt><dd>npm start (bot)</dd><dt>3</dt><dd>node hub/server/server.js (site)</dd></dl></div></div></section>
<section>${titulo("registro", "Atividade recente", "O que o bot mudou no site.")}<div class="card">${Dados.atual.feed.slice(-12).reverse().map((l) => `<div>› ${esc(l)}</div>`).join("") || "Nada ainda. O primeiro /portfolio aparece aqui."}</div></section>`;
  },
  comandos() {
    return `<section>${titulo("manual", "Comandos", "O prefixo padrão do Takeshi é /. Se o seu grupo usa ! ou outro, troque a barra.")}<input id="qc" type="search" placeholder="Filtrar comandos" aria-label="Filtrar comandos" style="margin-bottom:16px"><div id="lc">${linhasCmd(COMANDOS)}</div></section>`;
  },
  faq() {
    const q = [["Como entro no site?", "Peça para alguém responder uma foto sua com /portfolio Seu Nome."], ["Quem pode editar meu portfólio?", "Você (se a foto respondida for sua) e os admins do grupo."], ["Quero tirar minha foto.", "Use /delportfolio Seu Nome ou peça a um admin."], ["O site demora a atualizar?", "Ele confere os dados a cada 8 segundos quando está ligado ao Termux."], ["Funciona no Netlify ou GitHub Pages?", "Sim, como site estático. Para os dados chegarem lá, use o publicar.sh que vem no pacote."]];
    return `<section>${titulo("dúvidas", "FAQ", "Respostas curtas.")}${q.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join("")}</section>`;
  },
};

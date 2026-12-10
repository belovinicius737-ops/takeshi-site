// Camada de dados. Para migrar para Supabase/Firebase, troque só carregar() e salvar().
const EXEMPLO = {
  versao: 1,
  site: { nome: "Takeshi Hub", slogan: "Onde o grupo vira lenda", sobre: "O hub oficial do nosso grupo. Os portfólios daqui são criados direto no WhatsApp, com o bot Takeshi.", link: "", tema: "vinho", fundo: "mar" },
  feed: [],
  members: [
    { id: "exemplo-dono", exemplo: true, nome: "Dono do Grupo", cargo: "Fundador", bio: "Perfil de exemplo. Edite no painel ou crie o seu com /portfolio.", adm: true, status: "online", cor: "#a3202c", tags: ["adm", "rolês"], modelo: "vinho",
      historia: "Espaço para contar a história da pessoa: como entrou no grupo, o que faz da vida e o que todo mundo precisa saber.",
      ficha: { apelido: "Chefia", pronome: "ele/dele", cidade: "Cidade exemplo", signo: "Leão", desde: "2024", comida: "Pizza", frase: "Quem não responde, paga o lanche." },
      musicas: [{ titulo: "Música favorita nº 1", artista: "Artista exemplo", url: "" }, { titulo: "Música favorita nº 2", artista: "Artista exemplo", url: "" }],
      gosta: ["madrugada", "praia"], naoGosta: ["vácuo", "corrente"], hobbies: ["jogos", "fotos"], tracos: ["Zoeira:90", "Paciência:40"], conquistas: ["Fundou o grupo"], amigos: ["Admin Exemplo", "Membro Exemplo"],
      links: [{ tipo: "Instagram", url: "https://instagram.com" }], campos: [{ chave: "Talento", valor: "sumir na hora de pagar" }],
      secoes: [{ titulo: "Sobre mim", tipo: "texto", itens: ["Escreva o que quiser aqui."] }, { titulo: "Habilidades", tipo: "skills", itens: ["Organizar rolê:90", "Responder rápido:35", "Mandar figurinha:100"] }, { titulo: "Projetos", tipo: "projetos", itens: ["Takeshi Hub | O site do grupo"] }, { titulo: "Linha do tempo", tipo: "timeline", itens: ["2024 | O grupo nasceu (exemplo)", "2026 | O site entrou no ar"] }] },
    { id: "exemplo-adm", exemplo: true, nome: "Admin Exemplo", cargo: "Moderação", bio: "Mantém a ordem, ou pelo menos tenta.", adm: true, modelo: "perfil", ficha: { signo: "Virgem", frase: "O mar está calmo, o grupo não." }, gosta: ["design"], status: "ausente", cor: "#c2185b", tags: ["adm", "design"], links: [], campos: [], secoes: [{ titulo: "Frase", tipo: "frase", itens: ["O caos também organiza."] }] },
    { id: "exemplo-membro", exemplo: true, nome: "Membro Exemplo", cargo: "Figurinheiro", bio: "Tem uma figurinha para cada situação.", status: "offline", modelo: "vidro", fundo: "estrelas", ficha: { apelido: "Fig" }, cor: "#7a4a1a", tags: ["memes"], links: [], campos: [{ chave: "Figurinhas", valor: "incontáveis" }], secoes: [{ titulo: "Favoritos", tipo: "lista", itens: ["Áudio curto", "Foto torta", "Meme repetido"] }] }
  ]
};
const Dados = {
  atual: structuredClone(EXEMPLO),
  rascunho: false,   // true enquanto há edições do painel não publicadas
  texto: "",
  normalizar(d) {
    const L = (v) => (Array.isArray(v) ? v : []);
    return { versao: d.versao || 0, site: { ...EXEMPLO.site, ...d.site }, feed: L(d.feed),
      members: L(d.members).map((m, i) => ({ ...m, id: String(m.id || "m" + i), nome: String(m.nome || "Sem nome"), tags: L(m.tags), links: L(m.links), campos: L(m.campos), secoes: L(m.secoes).map((s) => ({ ...s, itens: L(s.itens) })) })) };
  },
  async carregar() {
    if (!location.protocol.startsWith("http")) return false;
    try {
      const r = await fetch("api/members.json", { cache: "no-store" });
      if (!r.ok) return false;
      const t = await r.text();
      if (t === this.texto || this.rascunho) return false;
      this.atual = this.normalizar(JSON.parse(t));
      this.texto = t;
      return true;
    } catch { return false; }
  },
  async salvar(senha) {
    const r = await fetch("api/salvar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha, dados: this.atual }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || "Este endereço não aceita publicação. Abra o site pelo server.js no Termux.");
    this.rascunho = false; this.texto = "";
    await this.carregar();
  },
};

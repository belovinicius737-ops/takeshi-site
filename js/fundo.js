// Fundos animados e temas. A escolha do visitante fica só no navegador dele.
const TEMAS = { vinho: ["#ff3b3b", "#2a0a1c", "#0a0710", "#9c2436"], oceano: ["#38d6ff", "#062033", "#04080f", "#0e5a78"], roxo: ["#c07bff", "#1c0b33", "#09060f", "#4a2080"], grafite: ["#e9e4dc", "#1b1b1f", "#09090a", "#4a4a52"] };
const FUNDOS = { mar: "Mar à noite", estrelas: "Céu estrelado", brasas: "Brasas", liso: "Liso", imagem: "Minha imagem" };
const guardado = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const guardar = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };

const Fundo = (() => {
  const c = document.getElementById("fundo"), x = c.getContext("2d");
  const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let tipo = "mar", cores = TEMAS.vinho, W = 0, H = 0, P = [], quadro = 0, imagem = "";
  function medir() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    P = Array.from({ length: 110 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + 0.4, v: Math.random() * 0.5 + 0.2 }));
  }
  function desenhar(t) {
    const [cor, ceu, base, onda] = cores;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ceu); g.addColorStop(1, base);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (tipo === "mar") {
      const h = H * 0.5, lx = W * 0.78, ly = H * 0.2;
      x.fillStyle = "#f4e6cb"; P.slice(0, 60).forEach((p, i) => { x.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(t / 900 + i)); x.fillRect(p.x, p.y * 0.5, p.r, p.r); });
      x.globalAlpha = 0.85; x.shadowColor = "#f4e6cb"; x.shadowBlur = 50; x.beginPath(); x.arc(lx, ly, Math.min(W, H) * 0.06, 0, 7); x.fill(); x.shadowBlur = 0;
      for (let n = 0; n < 5; n++) {
        const y0 = h + n * H * 0.085, a = 7 + n * 5, vel = t / (1500 - n * 180);
        x.beginPath(); x.moveTo(0, H);
        for (let px = 0; px <= W + 12; px += 12) x.lineTo(px, y0 + Math.sin(px / (95 + n * 35) + vel + n) * a + Math.sin(px / 47 - vel * 1.4) * a * 0.3);
        x.lineTo(W + 12, H); x.globalAlpha = 0.9; x.fillStyle = base; x.fill();
        x.globalAlpha = 0.3 + n * 0.1; x.fillStyle = onda; x.fill(); x.globalAlpha = 0.55; x.strokeStyle = "#f4a9a0"; x.lineWidth = 1.5; x.stroke();
      }
      x.fillStyle = "#f4e6cb";
      for (let i = 0; i < 28; i++) { const y = h + 8 + i * ((H - h) / 30), l = (14 + i * 3) * (0.6 + 0.4 * Math.sin(t / 420 + i * 2)); x.globalAlpha = 0.28 * (1 - i / 32); x.fillRect(lx - l / 2 + Math.sin(t / 700 + i) * 10, y, l, 2); }
    } else if (tipo === "estrelas" || tipo === "brasas") {
      P.forEach((p, i) => {
        if (tipo === "brasas" && !calmo) { p.y -= p.v; p.x += Math.sin(t / 800 + i) * 0.3; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; } }
        x.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t / 700 + i)); x.fillStyle = tipo === "brasas" ? cor : "#fff"; x.beginPath(); x.arc(p.x, p.y, tipo === "brasas" ? p.r * 1.4 : p.r, 0, 7); x.fill();
      });
    }
    x.globalAlpha = 1;
  }
  function laco(t) { desenhar(t); if (!calmo && (tipo === "mar" || tipo === "estrelas" || tipo === "brasas")) quadro = requestAnimationFrame(laco); }
  function aplicar(novoTipo, tema, src) {
    const t = FUNDOS[novoTipo] ? novoTipo : "mar", co = TEMAS[tema] || TEMAS.vinho;
    if (t === tipo && co === cores && src === imagem && quadro) return;
    tipo = t; cores = co; imagem = src;
    document.documentElement.style.setProperty("--red", co[0]);
    document.documentElement.style.setProperty("--vinho", co[3]);
    const usaImagem = tipo === "imagem" && src;
    c.style.display = usaImagem ? "none" : "block";
    document.body.style.backgroundImage = usaImagem ? `linear-gradient(#000a,#000c),url("${src}")` : "none";
    cancelAnimationFrame(quadro); quadro = 0;
    if (!usaImagem) quadro = requestAnimationFrame(laco);
  }
  addEventListener("resize", () => { medir(); cancelAnimationFrame(quadro); quadro = requestAnimationFrame(laco); });
  medir();
  return { aplicar };
})();

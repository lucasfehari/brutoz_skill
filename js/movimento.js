/* BRUTOZ · sistema de movimento da página.
   Todo número de movimento mora aqui. As medidas são as da skill; o código foi reescrito para o navegador.
   pico  = segundos até o ponto mais alto (frequência)     passa = quanto ultrapassa o alvo (overshoot)
   O amortecimento sai dos dois: a = -ln(passa) / pico, w = π / pico. */
window.BZ = window.BZ || {};
BZ.T = {
  mola: {                                   // elasticidade, frequência, amortecimento, overshoot
    texto:   { pico: 0.24, passa: 0.10 },   // palavras
    liquida: { pico: 0.28, passa: 0.14 },   // cápsulas, cartões, personagem
    botao:   { pico: 0.25, passa: 0.26 },   // botão ao soltar
    pesada:  { pico: 0.36, passa: 0.06 },   // vídeo, janela, painel
    seda:    { pico: 0.42, passa: 0.02 },   // cursor, luz, recolher
  },
  palavra: { sobe: 0.85, passa: 0.12, borra: 0.24, freq: 1.75, passo: 0.1, dura: 0.95 }, // título: sobe do desfoque, passa 12% e para
  pingo:   { de: 0.5, sobe: 26 },           // objeto nasce menor e assenta
  ordem:   { folga: 0.11 },                 // stagger entre peças iguais
  aperta:  { escala: 0.955, ms: 90 },       // compressão do clique (antecipação)
  cursor:  { ima: 5, alcance: 70 },         // atração do botão, em px
  olhar:   { giro: 0.52, sobe: 0.34 },      // quanto o personagem vira, em radianos
  camera:  { perspectiva: 1100, inclina: 11, deriva: 0.025, longe: 0.9 }, // vídeo que chega com a rolagem
  camadas: { palavra: 0.16, luz: 0.06 },    // profundidade: fração da rolagem que cada camada anda a mais
};
(() => {
  const T = BZ.T, sat = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => ((x = sat(x)), x * x * x * (10 - 15 * x + 6 * x * x));
  const cte = (m) => ({ a: -Math.log(m.passa) / m.pico, w: Math.PI / m.pico });
  const mola = (t, m) => { if (t <= 0) return 0; const { a, w } = cte(m); return 1 - Math.exp(-a * t) * (Math.cos(w * t) + (a / w) * Math.sin(w * t)); };
  // Tempo até sobrar menos de 0,3% de balanço
  const repouso = (m) => Math.log(330) / cte(m).a;
  // A mesma mola como curva de CSS: roda fora do JavaScript, sem travar a página
  const curva = (m, n = 36) => { const d = repouso(m); return "linear(" + [...Array(n + 1)].map((_, i) => (i === n ? 1 : +mola((i / n) * d, m).toFixed(4))).join(",") + ")"; };
  const nota = CSS.supports("transition-timing-function", "linear(0,1)"), raiz = document.documentElement;
  for (const k in T.mola) { raiz.style.setProperty(`--mola-${k}`, nota ? curva(T.mola[k]) : "cubic-bezier(.2,1.3,.4,1)"); raiz.style.setProperty(`--tempo-${k}`, repouso(T.mola[k]).toFixed(3) + "s"); }
  raiz.style.setProperty("--aperta", T.aperta.escala); raiz.style.setProperty("--aperta-ms", T.aperta.ms + "ms");
  // Mola viva: o alvo pode mudar no meio do caminho sem tranco (cursor, toque, rolagem)
  class Viva { constructor(v, m) { this.v = v; this.alvo = v; this.vel = 0; this.usa(m); } usa(m) { const { a, w } = cte(m); this.k = a * a + w * w; this.c = 2 * a; return this; }
    passo(dt) { for (let n = Math.ceil(dt / 0.008), h = dt / n; n-- > 0; ) { this.vel += (this.k * (this.alvo - this.v) - this.c * this.vel) * h; this.v += this.vel * h; } return this.v; }
    get parada() { return Math.abs(this.vel) < 0.002 && Math.abs(this.alvo - this.v) < 0.0008; } }
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  // Título: separa em palavras uma vez, sem mudar a leitura para leitor de tela nem a quebra de linha
  function separa(el) {
    if (el.dataset.pronto) return [...el.querySelectorAll(".pal")]; el.dataset.pronto = 1; const l = [];
    const anda = (no) => [...no.childNodes].forEach((f) => { if (f.nodeType === 3) { const fr = document.createDocumentFragment(); f.data.split(/(\s+)/).forEach((s) => { if (!s.trim()) return fr.append(s); const e = document.createElement("span"); e.className = "pal"; e.textContent = s; l.push(e); fr.append(e); }); f.replaceWith(fr); } else if (f.nodeType === 1 && f.tagName !== "BR") anda(f); });
    anda(el); return l;
  }
  const quadrosPalavra = () => { const p = T.palavra, cai = -Math.log(p.passa) * 2 * p.freq, n = 30; return [...Array(n + 1)].map((_, i) => { const u = (i / n) * p.dura, falta = Math.exp(-cai * u) * Math.cos(2 * Math.PI * p.freq * u) * (1 - suave((u - 0.55) / 0.4)), b = p.borra * Math.exp(-10 * u);
    return { transform: `translateY(${(p.sobe * falta).toFixed(4)}em) scale(${(1 - 0.2 * falta).toFixed(4)},${(1 - 0.12 * falta).toFixed(4)})`, filter: b < 0.006 ? "none" : `blur(${b.toFixed(4)}em)`, opacity: sat(u / 0.11) }; }); };
  let QP; const salta = (el, { em = 0, passo = T.palavra.passo } = {}) => { const ps = separa(el); if (calmo.matches) return; QP ??= quadrosPalavra(); ps.forEach((p, i) => p.animate(QP, { duration: T.palavra.dura * 1000, delay: (em + i * passo) * 1000, fill: "backwards" })); };
  const pinga = (el, { em = 0, m = T.mola.liquida, de = T.pingo.de, sobe = T.pingo.sobe } = {}) => { if (calmo.matches) return; const d = repouso(m), n = 30; el.animate([...Array(n + 1)].map((_, i) => { const u = (i / n) * d, p = mola(u, m), j = Math.max(0, p - 1); return { transform: `translateY(${((1 - p) * sobe).toFixed(2)}px) scale(${(de + (1 - de) * p).toFixed(4)},${(de + (1 - de) * (p - j * 1.4)).toFixed(4)})`, opacity: sat(u / 0.07) }; }), { duration: d * 1000, delay: em * 1000, fill: "backwards" }); };
  Object.assign(BZ, { sat, suave, mola, repouso, Viva, salta, pinga, separa, calmo });
})();

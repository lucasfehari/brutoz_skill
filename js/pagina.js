/* BRUTOZ · comportamento da página */
(() => {
  const { CONFIG, T, Viva, sat, salta, calmo } = BZ, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], raiz = document.documentElement;

  /* ---------- eventos da página. O clique de compra vai também para o pixel da Meta. Quem for medir mais escuta "brutoz:evento" ou lê window.brutozEventos ---------- */
  const fila = (window.brutozEventos = []), evento = (nome, dados = {}) => { const e = { nome, quando: Date.now(), ...dados }; fila.push(e); dispatchEvent(new CustomEvent("brutoz:evento", { detail: e })); };
  BZ.evento = evento; evento("ver_pagina");

  /* ---------- compra: leva UTM até o checkout ---------- */
  const guarda = (() => { let g = {}; try { g = JSON.parse(sessionStorage.getItem("bz-origem") || "{}"); } catch {} const q = new URLSearchParams(location.search); let n = {}; CONFIG.levar.forEach((k) => q.get(k) && (n[k] = q.get(k))); if (Object.keys(n).length) { g = n; try { sessionStorage.setItem("bz-origem", JSON.stringify(g)); } catch {} } return g; })();
  let url = null; try { const u = new URL(CONFIG.checkout); if (u.protocol === "https:") { for (const k in guarda) u.searchParams.set(k, guarda[k]); url = u.href; } } catch {}
  $$("[data-comprar]").forEach((b) => { const onde = b.dataset.comprar, leva = onde !== "topo" || url; if (url) b.href = url;
    b.addEventListener("click", (e) => { evento("clicar_comprar", { onde }); if (url) { evento("sair_para_checkout", { onde }); if (window.fbq) fbq("trackCustom", "CliqueComprar", { onde }); } else if (leva) { e.preventDefault(); aviso("O link de pagamento ainda não foi configurado."); } }); });
  let av; function aviso(s) { if (!av) { av = document.createElement("p"); av.className = "aviso"; av.setAttribute("role", "status"); document.body.append(av); } av.textContent = s; av.classList.add("vivo"); clearTimeout(av.h); av.h = setTimeout(() => av.classList.remove("vivo"), 3200); }

  /* ---------- foto autorizada, se houver ---------- */
  if (CONFIG.rosto) $$("[data-foto]").forEach((e) => { const i = new Image(); i.src = CONFIG.rosto; i.alt = ""; i.width = i.height = 32; e.prepend(i); });

  /* ---------- título ---------- */
  const [h, ...hs] = $$("[data-salta]"); salta(h, { em: 0.12 });
  if (!calmo.matches) { const ve = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; ve.unobserve(e.target); e.target.classList.remove("espera"); salta(e.target); }), { rootMargin: "0px 0px -14% 0px" }); hs.forEach((e) => { BZ.separa(e); if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("espera"); ve.observe(e); } }); }

  /* ---------- botão: luz na superfície e atração leve, só com mouse ---------- */
  const fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fino) $$(".botao").forEach((b) => { b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; b.style.setProperty("--bx", x * 100 + "%"); b.style.setProperty("--by", y * 100 + "%"); if (!calmo.matches) { b.style.setProperty("--ix", (x - 0.5) * 2 * T.cursor.ima + "px"); b.style.setProperty("--iy", (y - 0.5) * T.cursor.ima + "px"); } }); b.addEventListener("pointerleave", () => ["--ix", "--iy"].forEach((k) => b.style.setProperty(k, "0px"))); });

  /* ---------- vídeos: só baixam perto da tela, só tocam na tela ---------- */
  const carrega = (v) => { if (v.dataset.ok) return; v.dataset.ok = 1; $$("source", v).forEach((s) => (s.src = (innerWidth < 760 && s.dataset.cel) || s.dataset.src)); v.load(); };
  BZ.carrega = carrega; const toca = (v) => v.play().catch(() => {}); BZ.toca = toca;
  const perto = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { carrega(e.target); perto.unobserve(e.target); } }), { rootMargin: "300px" });
  const dentro = new IntersectionObserver((l) => l.forEach(({ target: v, intersectionRatio: r }) => { if (r > 0.35 && !calmo.matches) toca(v); else v.pause(); }), { threshold: [0, 0.36] });
  const heroi = $('[data-video="hero"]'); let heroiNaTela = true;
  // o da abertura já nasce rodando. Se o celular segurar (economia de bateria), tenta de novo quando dá e no primeiro toque
  if (calmo.matches) { heroi.autoplay = false; heroi.pause(); heroi.controls = true; }
  else { heroi.muted = true; const roda = () => { if (heroiNaTela && !document.hidden && heroi.paused) toca(heroi); }; roda(); heroi.addEventListener("canplay", roda); addEventListener("pageshow", roda); document.addEventListener("visibilitychange", roda); ["touchend", "click", "scroll"].forEach((n) => addEventListener(n, roda, { passive: true }));
    new IntersectionObserver(([e]) => { heroiNaTela = e.isIntersecting; if (heroiNaTela) roda(); else heroi.pause(); }).observe(heroi); }

  /* ---------- personagem ---------- */
  const nasce = (cx, primeiro) => { const cv = $("canvas", cx), p = BZ.personagem(cv, { reserva: $("svg", cx) }); if (!p) { cv.remove(); return; }
    let mexeu = 0; const mira = (e) => { mexeu = performance.now(); const r = cx.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (innerWidth * 0.42), y = -(e.clientY - r.top - r.height / 2) / (innerHeight * 0.5); p.olha(x, y); if (!calmo.matches) { raiz.style.setProperty("--lx", sat(x, -1, 1).toFixed(3)); raiz.style.setProperty("--ly", (-sat(y, -1, 1)).toFixed(3)); } };
    addEventListener("pointermove", mira, { passive: true }); addEventListener("pointerdown", mira, { passive: true });
    cx.addEventListener("pointerdown", () => p.aperta()); ["pointerup", "pointercancel", "pointerleave"].forEach((n) => cx.addEventListener(n, () => p.solta()));
    // Sozinho, ele divide o olhar entre quem chegou, o título e o vídeo
    const roteiro = primeiro ? [[0, 0.05], [-0.25, 0.75], [0, 0], [0.3, -0.6]] : [[0, 0], [-0.5, -0.5], [0.35, 0.3]]; let i = 0; setInterval(() => { if (performance.now() - mexeu > 3500) p.olha(...roteiro[i++ % roteiro.length]); }, 2100);
    if (primeiro) p.salta(); return p; };
  const parado = window.requestIdleCallback || ((f) => setTimeout(f, 200)); const b1 = $(".abertura .bicho"); parado(() => nasce(b1, true)); BZ.nasce = nasce;

  /* ---------- rolagem: palavra gigante e vídeo que chega de frente. Só lê a rolagem, nunca a prende ---------- */
  const gig = $(".gigante"), mostra = $(".mostra"); let pede = 0; const vCel = matchMedia("(max-width: 759px)");
  const rola = () => { pede = 0; if (calmo.matches) return; const y = scrollY, H = innerHeight; if (y < H * 2.2) { const u = sat(y / (H * 0.9)); gig.style.setProperty("--anda", ((vCel.matches ? 36 : 4) * (0.5 - u)).toFixed(2)); if (!vCel.matches) { const r = mostra.getBoundingClientRect(), c = BZ.suave(sat((r.top - H * 0.32) / (H * 0.6))); mostra.style.setProperty("--rx", (c * T.camera.inclina).toFixed(2) + "deg"); mostra.style.setProperty("--es", (1 - (1 - T.camera.longe) * c).toFixed(4)); } } (BZ.aoRolar || []).forEach((f) => f()); };
  const pedeRola = () => { if (!pede) pede = requestAnimationFrame(rola); }; addEventListener("scroll", pedeRola, { passive: true }); addEventListener("resize", pedeRola); rola();

  /* ---------- som: três faixas de verdade, presas ao vídeo ---------- */
  { const cx = $("[data-som]"), v = $("video", cx), bt = $("[data-toca]", cx), fx = $("[data-faixa]", cx), O = JSON.parse($("#ondas").textContent), D = 20.6, ii = $$(".ondas i", cx), mm = $$(".marcas b", cx), ag = $(".agulha", cx), rot = $("span", bt); perto.observe(v);
    let musica = "batida", efeitos = true, ctx, G = {}, B = {}, fontes = [], tocando = false, pronto, vez = 0;
    const onda = () => O[musica].forEach((h, i) => ii[i].style.setProperty("--h", Math.max(0.06, h).toFixed(2))); onda();
    const ganhos = () => { if (!ctx) return; const n = ctx.currentTime, p = (k, x) => G[k].gain.setTargetAtTime(x, n, 0.05); p("batida", musica === "batida" ? 1 : 0); p("remix", musica === "remix" ? 1 : 0); p("efeitos", efeitos ? 1 : 0); };
    const abre = () => pronto ??= (async () => { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -8; c.connect(ctx.destination); await Promise.all(["batida", "remix", "efeitos"].map(async (k) => { G[k] = ctx.createGain(); G[k].gain.value = 0; G[k].connect(c); B[k] = await new Promise(async (ok, no) => { try { ctx.decodeAudioData(await (await fetch(`midia/som-${k}.m4a`)).arrayBuffer(), ok, no); } catch (e) { no(e); } }); })); })();
    const cala = () => { fontes.forEach((f) => { try { f.stop(); } catch {} }); fontes = []; };
    const alinha = () => { cala(); if (!tocando || !ctx) return; const t = v.currentTime % D; fontes = ["batida", "remix", "efeitos"].map((k) => { const f = ctx.createBufferSource(); f.buffer = B[k]; f.connect(G[k]); f.start(0, Math.min(t, B[k].duration - 0.01)); return f; }); cala.t0 = ctx.currentTime - t; };
    const estado = (on) => { tocando = on; bt.setAttribute("aria-pressed", on); rot.textContent = on ? "Pausar" : "Tocar com som"; };
    const parar = () => { vez++; estado(false); v.pause(); cala(); };
    const tocar = async () => { const eu = ++vez; estado(true); BZ.soUm(parar); carrega(v); rot.textContent = "Abrindo o som"; const ab = abre(); ctx && ctx.resume(); try { await v.play(); await ab; } catch { if (eu === vez) { pronto = null; parar(); aviso("O som não abriu. Toque de novo."); } return; } if (eu !== vez) return; rot.textContent = "Pausar"; v.currentTime = Math.max(0, v.currentTime < 0.6 || !tocar.ja ? 0 : v.currentTime); tocar.ja = 1; ganhos(); alinha(); evento("tocar_demonstracao", { qual: "som" }); laco(); };
    bt.addEventListener("click", () => (tocando ? parar() : tocar()));
    $("video", cx).addEventListener("click", () => (tocando ? parar() : tocar()));
    const desenha = () => { const q = (v.currentTime % D) / D; ag.style.left = q * 100 + "%"; ii.forEach((e, i) => e.classList.toggle("foi", (i + 0.5) / ii.length < q)); mm.forEach((e) => { const d = v.currentTime - e.dataset.m; e.classList.toggle("bate", tocando && efeitos && d >= 0 && d < 0.13); }); fx.setAttribute("aria-valuenow", Math.round(v.currentTime)); };
    let ultimo = 0; const laco = () => { if (!tocando) return; desenha(); if (ctx && fontes.length) { const a = ctx.currentTime - cala.t0; if (v.currentTime < ultimo - 5 || Math.abs(a - v.currentTime) > 0.12) alinha(); } if (ultimo < D - 0.4 && v.currentTime >= D - 0.4) evento("concluir_demonstracao", { qual: "som" }); ultimo = v.currentTime; requestAnimationFrame(laco); };
    const vai = (t) => { carrega(v); v.currentTime = sat(t, 0, D - 0.1); alinha(); desenha(); };
    let arrasta = false; const pos = (e) => { const r = fx.getBoundingClientRect(); vai(((e.clientX - r.left) / r.width) * D); }; fx.addEventListener("pointerdown", (e) => { arrasta = true; pos(e); }); fx.addEventListener("pointermove", (e) => arrasta && pos(e)); ["pointerup", "pointercancel", "pointerleave"].forEach((n) => fx.addEventListener(n, () => (arrasta = false)));
    fx.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); vai(v.currentTime + d); } });
    const tr = $(".troca", cx), rs = $$("[data-musica]", tr), escolhe = (b) => { musica = b.dataset.musica; rs.forEach((x) => { const on = x === b; x.setAttribute("aria-checked", on); x.tabIndex = on ? 0 : -1; }); tr.classList.toggle("dois", musica === "remix"); onda(); ganhos(); if (!tocando) tocar(); }; rs.forEach((b) => b.addEventListener("click", () => escolhe(b)));
    tr.addEventListener("keydown", (e) => { if (/Arrow/.test(e.key)) { e.preventDefault(); const b = rs[musica === "batida" ? 1 : 0]; b.focus(); escolhe(b); } });
    const ch = $("[data-efeitos]", cx); ch.addEventListener("click", () => { efeitos = !efeitos; ch.setAttribute("aria-checked", efeitos); cx.classList.toggle("mudo", !efeitos); ganhos(); });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && tocando) parar(); }).observe(cx);
  }

  /* ---------- pedido: a frase acende na hora em que a cena dela passa ---------- */
  { const cx = $(".pedido"), v = $("video", cx), bt = $("[data-ver]", cx), rot = $("span", bt), fs = $$("[data-t]", cx), T0 = fs.map((b) => +b.dataset.t); let mudoAuto = true, comecou = false; perto.observe(v); v.loop = false;
    const pinta = () => { const t = v.currentTime, D = v.duration || 15, on = comecou && !(v.ended); fs.forEach((b, i) => { const a = T0[i], z = T0[i + 1] ?? D, vivo = on && t >= a && t < z; b.classList.toggle("agora", vivo); if (vivo) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); b.style.setProperty("--q", vivo ? ((t - a) / (z - a)).toFixed(3) : 0); }); if (!v.paused) requestAnimationFrame(pinta); };
    v.addEventListener("play", () => { comecou = true; bt.setAttribute("aria-pressed", !v.muted); rot.textContent = v.muted ? "Ver com som" : "Pausar"; pinta(); }); v.addEventListener("pause", () => { bt.setAttribute("aria-pressed", false); rot.textContent = "Ver com som"; pinta(); }); v.addEventListener("seeked", pinta);
    v.addEventListener("ended", () => { evento("concluir_demonstracao", { qual: "pedido" }); if (v.muted && visto) { v.currentTime = 0; toca(v); } });
    const comSom = (t) => { mudoAuto = false; BZ.soUm(() => v.pause()); carrega(v); v.muted = false; if (t != null) v.currentTime = t; toca(v); rot.textContent = "Pausar"; bt.setAttribute("aria-pressed", true); evento("tocar_demonstracao", { qual: "pedido" }); };
    const alterna = () => (!v.paused && !v.muted ? v.pause() : comSom(v.muted || v.ended ? 0 : null)); bt.addEventListener("click", alterna); v.addEventListener("click", alterna);
    fs.forEach((b, i) => b.addEventListener("click", () => { carrega(v); const t = T0[i] + (i ? 0.02 : 0); const vai = () => { v.currentTime = t; toca(v); }; if (v.readyState) vai(); else v.addEventListener("loadedmetadata", vai, { once: true }); evento("tocar_demonstracao", { qual: "pedido", frase: i + 1 }); }));
    let visto = false; new IntersectionObserver(([e]) => { visto = e.intersectionRatio > 0.35; if (!visto) v.pause(); else if (mudoAuto && !calmo.matches ) toca(v); }, { threshold: [0, 0.36] }).observe(v);
  }

  /* ---------- como instalar: toca com som quando a pessoa pede ---------- */
  { const v = $('[data-video="instala"]'), bt = $("[data-instala]"), rot = $("span", bt), para = () => v.pause(); perto.observe(v);
    const mostra = () => { const on = !v.paused; bt.setAttribute("aria-pressed", on); rot.textContent = on ? "Pausar" : "Ver como instala"; }; ["play", "pause", "ended"].forEach((n) => v.addEventListener(n, mostra)); v.addEventListener("ended", () => evento("concluir_demonstracao", { qual: "instala" }));
    const alterna = () => { if (!v.paused) return para(); BZ.soUm(para); carrega(v); toca(v); evento("tocar_demonstracao", { qual: "instala" }); }; bt.addEventListener("click", alterna); v.addEventListener("click", alterna);
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) para(); }).observe(v); }

  /* ---------- galeria: o do centro toca e vem para a frente ---------- */
  { const tr = $(".trilho"), ps = $$(".peca", tr); let ativo = -1, na = false; const vs = ps.map((p) => $("video", p)), bs = ps.map((p) => $("[data-som-peca]", p));
    // som original de cada vídeo: só com toque, um por vez, e cala ao trocar de vídeo ou sair da tela
    if (!CONFIG.somDosExemplos) bs.forEach((b) => b.remove());
    const mostraSom = () => bs.forEach((b, i) => { const on = !vs[i].muted && !vs[i].paused; b.setAttribute("aria-pressed", on); $("span", b).textContent = on ? "Silenciar" : "Ouvir"; }), cala = () => { vs.forEach((v) => { v.muted = true; }); mostraSom(); };
    const somDe = (i) => { if (!CONFIG.somDosExemplos) return; if (!vs[i].muted && !vs[i].paused) return calmo.matches ? (vs[i].pause(), cala()) : cala(); BZ.soUm(cala); cala(); carrega(vs[i]); vs[i].muted = false; vs[i].currentTime = 0; vs[i].play().then(mostraSom, () => { cala(); aviso("O som não abriu. Toque de novo."); }); evento("tocar_demonstracao", { qual: "galeria", video: i + 1 }); };
    bs.forEach((b, i) => b.addEventListener("click", (e) => { e.stopPropagation(); if (i !== onde()) vai(i); else somDe(i); }));
    const mede = () => { const c = innerWidth / 2; let m = 0, md = 1e9; ps.forEach((p, i) => { const l = tr.offsetLeft + p.offsetLeft - tr.scrollLeft + p.offsetWidth / 2, x = (l - c) / (p.offsetWidth + 24), s = sat(x, -1, 1); if (!calmo.matches) { p.style.setProperty("--s", s.toFixed(3)); p.style.setProperty("--d", Math.abs(s).toFixed(3)); } if (Math.abs(x) < md) { md = Math.abs(x); m = i; } }); if (na && (m !== ativo || vs[m].paused)) { if (m !== ativo) { cala(); bs.forEach((b, i) => (b.tabIndex = i === m ? 0 : -1)); } ativo = m; vs.forEach((v, i) => { if (i === m) { carrega(v); if (!calmo.matches) toca(v); } else v.pause(); }); } if (!na) { ativo = -1; vs.forEach((v) => v.pause()); cala(); } };
    let q = 0; const pede2 = () => { if (!q) q = requestAnimationFrame(() => { q = 0; mede(); }); }; tr.addEventListener("scroll", pede2, { passive: true }); addEventListener("resize", pede2); new IntersectionObserver(([e]) => { na = e.isIntersecting; mede(); }, { threshold: 0.2 }).observe(tr);
    const vai = (i) => { const p = ps[sat(i, 0, ps.length - 1)]; tr.scrollTo({ left: p.offsetLeft + p.offsetWidth / 2 - innerWidth / 2, behavior: calmo.matches ? "auto" : "smooth" }); }; const onde = () => { const c = innerWidth / 2; return ps.reduce((m, p, i) => (Math.abs(p.offsetLeft - tr.scrollLeft + p.offsetWidth / 2 - c) < Math.abs(ps[m].offsetLeft - tr.scrollLeft + ps[m].offsetWidth / 2 - c) ? i : m), 0); };
    $$("[data-passa]").forEach((b) => b.addEventListener("click", () => vai(onde() + +b.dataset.passa))); tr.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); vai(onde() + d); } }); ps.forEach((p, i) => p.addEventListener("click", () => { if (i !== onde()) vai(i); else if (CONFIG.somDosExemplos) somDe(i); else if (calmo.matches) { vs[i].controls = true; carrega(vs[i]); } }));
    const meio = () => { tr.scrollLeft = ps[1].offsetLeft + ps[1].offsetWidth / 2 - innerWidth / 2; mede(); }; meio(); addEventListener("load", meio, { once: true }); // começa no do meio, com vizinho dos dois lados
  }

  /* ---------- passos ---------- */
  { const j = $("#janela"), bs = $$(".lista button"); let mao = false; const vai = (i) => { bs.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; }); j.dataset.passo = i + 1; j.setAttribute("aria-labelledby", bs[i].id); }; bs.forEach((b, i) => { b.addEventListener("click", () => { mao = true; vai(i); }); b.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); mao = true; const n = (i + d + bs.length) % bs.length; bs[n].focus(); vai(n); } }); });
    // Mostra o caminho uma vez, sozinho. Tocou, a pessoa manda.
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting || calmo.matches) return; o.disconnect(); [1, 2].forEach((n) => setTimeout(() => !mao && vai(n), n * 2600)); }, { threshold: 0.6 }).observe(j); }

  /* ---------- convite: abre uma vez por dia, nunca por cima da oferta, de um som ou de quem já foi comprar ---------- */
  { const d = $(".convite"), CH = "bz-convite", viu = () => { try { return Date.now() - +localStorage.getItem(CH) < 864e5; } catch { return false; } }, marca = () => { try { localStorage.setItem(CH, Date.now()); } catch {} };
    let naOferta = false, foi = false; new IntersectionObserver(([e]) => (naOferta = e.isIntersecting)).observe($("#oferta")); $$("[data-comprar]").forEach((b) => b.addEventListener("click", () => { foi = true; marca(); if (d.open) d.close(); }));
    const ocupado = () => naOferta || document.hidden || $$("video").some((v) => !v.paused && !v.muted) || $('[data-toca][aria-pressed="true"]');
    const abre = () => { if (foi || d.open) return; if (ocupado()) return setTimeout(abre, 2500); marca(); d.showModal(); evento("abrir_convite"); };
    $$("[data-fecha]", d).forEach((b) => b.addEventListener("click", () => d.close())); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); d.addEventListener("close", () => evento("fechar_convite"));
    if (CONFIG.convite > 0 && !viu()) setTimeout(abre, CONFIG.convite * 1000); }

  /* ---------- um som por vez ---------- */
  { let atual = null; BZ.soUm = (para) => { if (atual && atual !== para) atual(); atual = para; }; }

  /* ---------- criador, oferta e botão fixo ---------- */
  { const b = $(".oferta .bicho"); new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); nasce(b, false); }, { rootMargin: "200px" }).observe(b); }
  { const f = $(".fixo"), c1 = $("#cta-1"), of = $(".oferta .cartao"); let passou = false, naOferta = false; const v = () => { const on = passou && !naOferta; f.classList.toggle("vivo", on); f.inert = !on; f.setAttribute("aria-hidden", !on); }; new IntersectionObserver(([e]) => { passou = !e.isIntersecting && e.boundingClientRect.top < 0; v(); }).observe(c1); new IntersectionObserver(([e]) => { naOferta = e.isIntersecting; v(); }).observe(of); }
})();

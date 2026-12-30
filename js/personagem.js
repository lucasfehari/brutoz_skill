/* BRUTOZ · o personagem com volume. Desenhado por conta direto na placa de vídeo, sem biblioteca 3D: são poucos KB.
   Geometria igual à do simbolo.svg (caixa de 120). Sem WebGL, o SVG que já está na página continua no lugar. */
(() => {
  const { Viva, T, sat, calmo } = BZ, P = (x, y) => [(x - 60) / 60, (60 - y) / 60];
  // Encolhe o olho pelo raio do canto; o arredondado volta na conta de distância
  const encolhe = (q, r) => q.map((_, i) => { const n = q.length, a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], N = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; }, n1 = N(a, b), n2 = N(b, c), k = r / (1 + n1[0] * n2[0] + n1[1] * n2[1]); return [b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k]; });
  const RO = 0.078, OE = encolhe([P(21, 42), P(61, 55), P(39, 81), P(26, 78)], RO), OD = encolhe([P(100, 38), P(102, 72), P(92, 80), P(57, 78)], RO), v2 = (p) => `vec2(${p[0].toFixed(4)},${p[1].toFixed(4)})`;
  const olho = (n, q) => `float ${n}(vec2 p){float d=1e9,s=1.;vec2 v[5];${q.map((p, i) => `v[${i}]=${v2(p)};`).join("")}v[4]=v[0];for(int i=0;i<4;i++){vec2 a=v[i+1],b=v[i],e=b-a,w=p-a,c=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(c,c));bvec3 k=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(k)||all(not(k)))s=-s;}return s*sqrt(d)-${RO};}`;
  const FRAG = `precision highp float;uniform vec2 uR;uniform vec4 uG;uniform vec4 uD;uniform vec4 uO;uniform vec2 uL;
${olho("olhoE", OE)}${olho("olhoD", OD)}
float corpo2(vec2 p){p.y=(p.y+.867)*1.634/(1.634+.1154*p.x)-.817;float r=p.x>0.?(p.y>0.?.5:.633):(p.y>0.?.567:.633);vec2 q=abs(p)-vec2(.867,.817)+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float map(vec3 p){p/=vec3(uD.x,uD.y,1.);float d=corpo2(p.xy),h;vec2 b=p.xy/vec2(.867,.85);b*=b;h=.23+.19*max(0.,1.-b.x)*max(0.,1.-b.y);vec2 w=vec2(d+.17,abs(p.z)-h+.17);return (min(max(w.x,w.y),0.)+length(max(w,0.))-.17)*.78;}
mat3 giro(vec3 g){vec3 s=sin(g),c=cos(g);return mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);}
vec3 amb(vec3 r){vec3 a=vec3(0.,.2,1.),b=vec3(.05,.55,1.);
 float cima=smoothstep(.42,.98,r.y+.22*r.x+.18*uL.x*r.x),lado=smoothstep(.34,.0,abs(r.x+.72-.12*uL.x))*smoothstep(-.75,.35,r.y),dir=smoothstep(.2,.0,abs(r.x-.88))*smoothstep(-.9,.1,r.y),chao=smoothstep(-.35,-1.,r.y);
 return a*(cima*.75+lado*.42+dir*.8+chao*.18)+b*(pow(cima,4.)*.65+pow(lado,5.)*.35+pow(dir,3.)*.4);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uR)/uR.y*1.28;uv-=uD.zw;vec3 ro=vec3(0.,0.,5.),rd=normalize(vec3(uv,-5.));mat3 m=giro(uG.xyz);
 vec3 o=ro*m,d=rd*m;float t=3.7,h=1.,perto=1e9;for(int i=0;i<56;i++){h=map(o+d*t);perto=min(perto,h);if(h<.0012||t>6.4)break;t+=h;}
 float px=2.56/uR.y,al=1.-smoothstep(0.,px*1.3,perto);if(al<=0.){gl_FragColor=vec4(0.);return;}
 vec3 p=o+d*t;vec2 e=vec2(.0025,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
 vec3 N=m*n,R=reflect(rd,N);float f=pow(1.-max(dot(N,-rd),0.),3.);
 vec3 c=vec3(.0022,.003,.006)+amb(R)*(.1+1.*f)+vec3(0.,.16,.85)*pow(f,2.)*.55;
 c+=vec3(.55,.75,1.)*pow(max(dot(R,normalize(vec3(-.45+.5*uL.x,.8+.25*uL.y,.55))),0.),42.)*.38;
 if(p.z>0.){vec2 q=p.xy/uD.xy-uO.xy;float ab=uO.z;vec2 qe=vec2(q.x,-.07+(q.y+.07)/ab),qd=vec2(q.x,-.06+(q.y+.06)/ab);float k=min(olhoE(qe),olhoD(qd))*mix(ab,1.,.4);float br=1.-smoothstep(-px*.6,px*.6,k);
  c=mix(c*(1.-.5*smoothstep(.05,.0,k)),vec3(.97,.98,1.),br);}
 c=pow(clamp(c,0.,1.),vec3(.4545*1.0+.0));c=mix(c,c*c*(3.-2.*c),.55);float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g/160.;
 gl_FragColor=vec4(c*al,al);}`;
  BZ.personagem = (cv, { reserva, aoPrimeiro } = {}) => {
    const gl = !/semwebgl/.test(location.search) && cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return null;
    const faz = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, faz(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); gl.attachShader(pr, faz(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn("personagem: sem 3D", gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1])); return null; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(["uR", "uG", "uD", "uO", "uL"].map((n) => [n, gl.getUniformLocation(pr, n)])), M = T.mola;
    const s = { giro: new Viva(0, M.liquida), sobe: new Viva(0, M.liquida), tomba: new Viva(0, M.liquida), alto: new Viva(0, M.liquida), amassa: new Viva(0, M.botao), ox: new Viva(0, M.texto), oy: new Viva(0, M.texto), lx: new Viva(0, M.seda), ly: new Viva(0, M.seda) };
    let qual = 1.5, visivel = false, roda = 0, ant = 0, pisca = 2.2, tp = 0, lento = 0, primeiro = true, morto = false;
    const mede = () => { const l = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, qual)); if (l && (cv.width !== l || cv.height !== l)) { cv.width = cv.height = l; gl.viewport(0, 0, l, l); } };
    const pinta = (ab) => { mede(); const e = 1 - s.amassa.v, vel = sat(Math.abs(s.alto.vel) * 0.05, 0, 0.22), sy = e * (1 + vel), sx = 1 / Math.sqrt(sy); gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform4f(U.uG, s.sobe.v, s.giro.v, s.tomba.v, 0); gl.uniform4f(U.uD, sx, sy, 0, s.alto.v); gl.uniform4f(U.uO, s.ox.v, s.oy.v, ab, 0); gl.uniform2f(U.uL, s.lx.v, s.ly.v); gl.drawArrays(gl.TRIANGLES, 0, 3); if (primeiro) { primeiro = false; reserva && (reserva.style.opacity = 0); aoPrimeiro && aoPrimeiro(); } };
    const passo = (ms) => { roda = 0; if (!visivel || morto) return; const dt = Math.min(0.05, (ms - ant) / 1000 || 0.016); ant = ms; for (const k in s) s[k].passo(dt); tp += dt;
      let ab = 1; if (tp > pisca) { const u = (tp - pisca) / 0.17; ab = u >= 1 ? 1 : Math.max(0.06, Math.abs(Math.cos(Math.PI * u))); if (u >= 1) { tp = 0; pisca = Math.random() < 0.2 ? 0.12 : 2.4 + Math.random() * 3.4; } }
      const t0 = performance.now(); pinta(ab); if (dt > 0.034 && performance.now() - t0 < 200) { if (++lento > 24 && qual > 0.8) { qual *= 0.8; lento = 0; } } else lento = Math.max(0, lento - 1);
      if (!calmo.matches) agenda(); };
    const agenda = () => { if (!roda) roda = requestAnimationFrame(passo); };
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); morto = true; if (reserva) reserva.style.opacity = 1; cv.style.visibility = "hidden"; });
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ant = performance.now(); if (visivel) agenda(); }, { rootMargin: "60px" }).observe(cv);
    addEventListener("resize", () => { mede(); agenda(); });
    return {
      // x, y de -1 a 1: para onde ele olha
      olha(x, y) { if (calmo.matches) return; x = sat(x, -1, 1); y = sat(y, -1, 1); s.giro.alvo = x * T.olhar.giro; s.sobe.alvo = -y * T.olhar.sobe; s.tomba.alvo = -x * 0.05; s.ox.alvo = x * 0.055; s.oy.alvo = y * 0.045; s.lx.alvo = x; s.ly.alvo = y; agenda(); },
      salta() { if (calmo.matches) return; s.alto.v = -2.3; s.alto.alvo = 0; s.giro.v = -0.5; agenda(); },
      aperta() { s.amassa.usa(M.seda); s.amassa.alvo = 0.2; agenda(); }, solta() { s.amassa.usa(M.botao); s.amassa.alvo = 0; tp = pisca; agenda(); }, estado: s, pinta: () => pinta(1),
    };
  };
})();

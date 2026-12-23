"use strict";
/* BeArt demo. All prices, times and texts of the workshops come from data.json. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uah = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0грн";
const people = n => {
  const a = n % 10, b = n % 100;
  return `${n}\u00a0${a === 1 && b !== 11 ? "людина" : a > 1 && a < 5 && (b < 12 || b > 14) ? "людини" : "людей"}`;
};

const press = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.replace("wait-press", "press"); press.unobserve(e.target); }
}), { threshold: .4 });
/* ---------- headings: every letter is pressed separately, like the stamps on the cups ---------- */
function stamp(el) {
  let n = 7, k = 0;
  const text = el.textContent;
  const rnd = () => (n = (n * 16807 + text.length) % 2147483647) / 2147483647 - .5;
  const box = document.createElement("span");
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = text.split(" ").map(w => `<span class="w">${[...w].map(c => `<span class="l" style="--y:${(rnd() * .07).toFixed(3)}em;--r:${(rnd() * 7).toFixed(1)}deg;--i:${k++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
  const h = el.closest("h1,h2");
  if (!h.hasAttribute("aria-label")) h.setAttribute("aria-label", h.textContent.trim());
  el.replaceChildren(box);
  if (!calm) { el.classList.add("wait-press"); press.observe(el); }
}

/* ---------- the potter's wheel, WebGL2 without libraries ---------- */
const Wheel = (() => {
  const cv = $("#wheel"), gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  const off = { ok: false, form() {}, decor() {}, word() {}, hold() {}, glaze() {}, photo: () => "" };
  if (!gl) return off;

  const N = 150, ROWS = 256, SEG = 120, TAU = Math.PI * 2, WALL = .07;
  // outer radius from the foot to the rim
  const FORMS = {
    "Чашка": { h: 1.3, r: [.5, .66, .76, .8, .79, .76], handle: true },
    "Тарілка": { h: .3, r: [.6, .78, 1, 1.18, 1.3, 1.38], flat: true },
    "Вазочка": { h: 1.95, r: [.5, .7, .8, .7, .45, .3, .29, .4] },
    "Горщик": { h: 1.4, r: [.52, .84, 1.02, 1.04, .9, .72, .7, .8] }
  };
  const spline = (p, t) => {
    const x = t * (p.length - 1), i = Math.min(p.length - 2, x | 0), f = x - i;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  };
  const profile = f => Array.from({ length: N }, (_, i) => spline(f.r, i / (N - 1)));

  /* ---------- shaders ---------- */
  const VS = `#version 300 es
  precision highp float; precision highp int;
  in vec2 a; uniform sampler2D P; uniform mat4 VP; uniform float spin, wob, grow; uniform int part; uniform vec4 hA, hB;
  out vec3 w, n, q; out float th, row;
  void main(){
    vec3 d, up = vec3(0,1,0);
    if (part < 3) {
      vec4 p = texelFetch(P, ivec2(int(a.x), part), 0);
      th = a.y * 6.2831853; float g = th + (part == 2 ? 0. : spin);
      d = vec3(sin(g), 0, cos(g)); w = d * p.x + up * p.y; n = d * p.z + up * p.w;
      q = vec3(sin(th) * p.x, p.y, cos(th) * p.x); row = a.x;
      if (part == 0) w.xz += wob * p.y * vec2(sin(spin * 1.), cos(spin * 1.));
    } else {
      // the handle: a tube along a flat curve
      float s = a.x * grow, f = a.y * 6.2831853, k = 1. - s;
      vec2 c = k*k*k*hA.xy + 3.*k*k*s*hA.zw + 3.*k*s*s*hB.xy + s*s*s*hB.zw;
      vec2 t = normalize(3.*k*k*(hA.zw-hA.xy) + 6.*k*s*(hB.xy-hA.zw) + 3.*s*s*(hB.zw-hB.xy));
      vec2 m = vec2(-t.y, t.x); float sz = min(1., grow * 1.4) * (1. + .35 * pow(abs(2.*s-1.), 6.));
      th = 4.712389; float g = th + spin; d = vec3(sin(g), 0, cos(g)); vec3 side = vec3(cos(g), 0, -sin(g));
      vec2 l = c + m * cos(f) * .062 * sz;
      w = d * l.x + up * l.y + side * sin(f) * .115 * sz;
      vec2 e = m * cos(f) / .062; n = normalize(d * e.x + up * e.y + side * sin(f) / .115);
      q = vec3(sin(th) * l.x + sin(f) * .1, l.y, cos(th) * l.x + sin(f) * .1); row = 0.;
    }
    gl_Position = VP * vec4(w, 1);
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp int;
  in vec3 w, n, q; in float th, row; out vec4 o;
  uniform sampler2D P, T; uniform vec3 eye, tint; uniform float H, pour, speck, stars, wordOn, flatForm, wet; uniform vec3 word; uniform int part;
  float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float outer(float y){ float x = clamp(y / H, 0., 1.) * ${N - 1}.; int i = int(x); return mix(texelFetch(P, ivec2(i,3),0).x, texelFetch(P, ivec2(min(i+1,${N - 1}),3),0).x, fract(x)); }
  float spots(vec3 p, float size){ vec3 i = floor(p); float m = 0.;
    for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ vec3 c = i+vec3(x,y,z); float r = hash(c+3.1);
      if(r>.62){ vec3 k = c+vec3(hash(c+7.),hash(c+13.),hash(c+19.)); m = max(m, 1.-smoothstep(.75,1.,distance(p,k)/(size*(.35+1.7*pow(hash(c+29.),3.))))); } }
    return m; }
  float star(vec2 p){ float a = atan(p.x,p.y), s = 6.2831853/5.; a = mod(a+s*.5,s)-s*.5; vec2 k = length(p)*vec2(cos(a),abs(sin(a))); return dot(k-vec2(1,0), normalize(vec2(.36,.62))); }
  // the studio seen in the glaze: a tall window on the left, warm bulbs on the right
  vec3 env(vec3 d, float soft){
    vec3 c = mix(vec3(.05,.047,.045), vec3(.24,.25,.28), smoothstep(-.6,1.,d.y));
    float ax = atan(d.x, d.z), wx = smoothstep(-1.5-soft,-1.3+soft*.2,ax)*(1.-smoothstep(-.55-soft*.2,-.4+soft,ax)), wy = smoothstep(.02-soft,.12,d.y)*(1.-smoothstep(.72,.8+soft,d.y));
    float bar = 1.-.75*(1.-soft)*(1.-smoothstep(.015,.03,abs(ax+.93)))-.75*(1.-soft)*(1.-smoothstep(.012,.025,abs(d.y-.42)));
    c += vec3(1.,.96,.9)*2.6*wx*wy*max(bar,0.)/(1.+soft*1.6);
    for(int i=0;i<4;i++){ float f=float(i); vec3 b=normalize(vec3(.55+f*.22,.62-.1*f*(1.-f*.2),.75-f*.35)); c += vec3(1.,.62,.24)*pow(max(dot(d,b),0.),mix(700.,30.,soft))*mix(5.,.5,soft); }
    return c;
  }
  float shade(vec3 p, vec3 L){
    float s = 1.;
    for(int i=1;i<26;i++){ float t = float(i)*.075; vec3 k = p+L*t; if(k.y>H) break;
      float r = length(k.xz), R = outer(k.y), d = k.y<.06 ? r-R : abs(r-(R-.035))-.035; s = min(s, .5+d*7./t); }
    return smoothstep(0.,1.,clamp(s,0.,1.));
  }
  void main(){
    vec3 N = normalize(n), V = normalize(eye-w), L = normalize(vec3(-.62,.78,.58));
    float inside = part==0 ? smoothstep(158.,166.,row) : 0., R = length(q.xz), ht = 0., cav = 0., ink = 0., edge = 0.;
    vec3 alb; float slipK = 0., gloss = 0., rough = 1., f0 = .04, ao = 1.;
    if (part==0 || part==3) {
      float gr = noise(q*vec3(9,34,9)), fine = noise(q*46.);
      if (part==0) ht += sin(q.y*58.+th*(inside>.5?-1.:1.))*.0021*(.5+gr)*(1.-.72*smoothstep(0.,.02,pour)) + gr*.004*(1.-.8*smoothstep(0.,.02,pour));
      ht += fine*.0022*(1.-.7*smoothstep(0.,.02,pour));
      if (part==0) {
        bool face = flatForm>.5 ? inside>.5 : inside<.5;
        if (face && stars>.5) {
          float k = 13., c = fract(th/6.2831853*k)-.5, rr = flatForm>.5 ? 1.08 : outer(H*.8);
          vec2 p = flatForm>.5 ? vec2(c*6.2831853/k*R, R-1.08) : vec2(c*6.2831853/k*rr, q.y-H*(wordOn>.5?.86:.6));
          cav = max(cav, 1.-smoothstep(-.12,.1,star(p/(wordOn>.5?.07:.085))));
          if (flatForm<.5) { float zz = abs(fract(th/6.2831853*44.)-.5)*.09; cav = max(cav, 1.-smoothstep(.008,.02,abs(q.y-H*.13-zz))); }
        }
        if (face && wordOn>.5) {
          vec2 uv = flatForm>.5 ? vec2(-q.x, -q.z)/vec2(word.y*word.z, word.y)+.5 : vec2((th-3.14159265)*outer(word.x)/(word.y*word.z)+.5, .5-(q.y-word.x)/word.y);
          if (uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) ink = texture(T, uv).r;
          cav = max(cav, ink);
        }
        ht -= cav*.034;
      }
      // glaze runs down from the rim and stops above the foot in uneven drips
      float drip = noise(vec3(sin(th)*3.2,cos(th)*3.2,4.))*.7+noise(vec3(sin(th)*8.,cos(th)*8.,9.))*.3;
      float line = mix(H+.2, .07, pour) - drip*.34*min(H,1.)*sin(3.14159*min(pour,.86)) ;
      float g = inside>.5 ? smoothstep(.1,.4,pour) : smoothstep(0.,.012,q.y-line);
      if (pour<=.001) g = 0.;
      edge = g*(1.-inside)*(1.-smoothstep(0.,.075,q.y-line)); ht += g*.011+edge*.008;
      vec3 raw = mix(vec3(.31,.195,.108), vec3(.43,.285,.168), gr*.6+fine*.35);
      raw *= 1.-cav*.55;
      vec3 gz = tint*(.9+.2*noise(q*5.));
      gz = mix(gz, tint*tint*.8, clamp(edge*.55+cav*.75,0.,1.));
      if (speck>.5) { vec3 dot3 = dot(tint,vec3(.33))>.3 ? vec3(.03,.03,.035) : vec3(.8,.79,.74); gz = mix(gz, dot3, max(spots(q*9.,.36), spots(q*21.+5.,.34)*.85)); }
      float lip = part==0 ? smoothstep(148.,153.,row)*(1.-smoothstep(159.,163.,row)) : 0.;
      gz = mix(gz, raw*.8, lip*.55*(1.-speck*.4));
      alb = mix(raw, gz, g); alb = mix(alb, g>.5 && dot(tint,vec3(.33))<.05 ? vec3(.75,.73,.68) : vec3(.022,.02,.02), smoothstep(.35,.7,ink)*.94); gloss = g; rough = mix(mix(.75,.42,wet), .02, g); f0 = mix(.035+.03*wet,.11,g);
      if (part==0) { ao = mix(1., exp(-(H-q.y)*1.05/max(outer(H),.25)), inside); ao *= 1.-cav*.35; ao *= mix(smoothstep(-.12,.3,q.y)*.45+.55,1.,inside); }
    } else {
      float r = length(q.xz), sm = noise(vec3(sin(th)*2.6,cos(th)*2.6,r*7.))*noise(vec3(sin(th)*9.,cos(th)*9.,r*3.)+7.);
      ht = part==1 ? sin(r*150.)*.0011 : 0.;
      float slip = part==1 ? smoothstep(.34,.47,sm+(.18-.2*(r-outer(0.)))*step(outer(0.)-.1,r)*wet) : smoothstep(.5,.6,sm)*.7;
      ht += slip*.006; slipK = slip;
      alb = mix(part==1 ? vec3(.1,.103,.11) : vec3(.035,.035,.04), vec3(.235,.168,.108), slip);
      rough = mix(part==1 ? .26 : .55, .6, slip); f0 = mix(part==1 ? .55 : .05, .04, slip);
      if (part==1) ao = mix(.35,1.,smoothstep(0.,.34,r-outer(0.)));
      if (part==2) ao = .75;
    }
    vec3 dx=dFdx(w), dy=dFdy(w), r1=cross(dy,N), r2=cross(N,dx); float det=dot(dx,r1);
    vec3 grad = sign(det)*(dFdx(ht)*r1+dFdy(ht)*r2); N = normalize(abs(det)*N-clamp(length(grad),0.,abs(det)*1.4)*normalize(grad+1e-9));
    float sh = shade(w+normalize(n)*.03, L), nl = max(dot(N,L),0.), nv = max(dot(N,V),.001);
    vec3 fill = mix(vec3(.13,.115,.1), vec3(.3,.32,.37), N.y*.5+.5) + vec3(.34,.19,.08)*max(dot(N,normalize(vec3(.9,.25,.35))),0.);
    vec3 c = alb*(vec3(1.75,1.62,1.45)*nl*sh + fill*ao*.95);
    float F = f0+(1.-f0)*pow(1.-nv,5.)*mix(1.,.25,rough);
    vec3 rf = reflect(-V,N); float soft = clamp(rough,0.02,.9);
    c += env(rf,soft)*F*ao*mix(.55,1.,sh)*(gloss>.5?1.7:1.);
    vec3 h = normalize(L+V);
    if (part==1) { vec3 tg = normalize(vec3(w.z,0,-w.x)); float a = dot(tg,h); c += vec3(1.,.97,.92)*(pow(max(1.-a*a,0.),70.)*.42+pow(max(1.-a*a,0.),9.)*.1)*sh*ao*(1.-slipK); }
    else c += vec3(1.,.95,.88)*pow(max(dot(N,h),0.),mix(380.,14.,sqrt(soft)))*mix(1.4,.1,sqrt(soft))*sh;
    c *= .92; c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
    o = vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);
  }`;
  const build = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  try {
    gl.attachShader(pr, build(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, build(gl.FRAGMENT_SHADER, FS));
    gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  } catch (e) { console.warn(e); return off; }
  gl.useProgram(pr);
  const loc = {}, U = k => k in loc ? loc[k] : loc[k] = gl.getUniformLocation(pr, k);

  /* ---------- meshes ---------- */
  function grid(rows, segs, fx) {
    const v = new Float32Array(rows * (segs + 1) * 2), ix = new Uint16Array((rows - 1) * segs * 6); let k = 0;
    for (let i = 0; i < rows; i++) for (let j = 0; j <= segs; j++) { v[k++] = fx(i); v[k++] = j / segs; }
    k = 0;
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < segs; j++) { const p = i * (segs + 1) + j, s = p + segs + 1; ix.set([p, p + 1, s, s, p + 1, s + 1], k); k += 6; }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    return () => { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); };
  }
  const lathe = grid(ROWS, SEG, i => i), tube = grid(48, 20, i => i / 47);

  // texture rows: 0 pot, 1 wheel head, 2 splash pan (radius, height, normal), 3 outer radius of the pot
  const tex = new Float32Array(ROWS * 4 * 4), at = (r, i) => (r * ROWS + i) * 4;
  function lay(row, pts) {
    for (let i = 0; i < ROWS; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(ROWS - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
      tex.set([pts[i][0], pts[i][1], dy / l, -dr / l], at(row, i));
    }
  }
  const along = pts => {  // walks a polyline from the outside to the centre
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return Array.from({ length: ROWS }, (_, k) => { const d = len.at(-1) * k / (ROWS - 1); let i = 1; while (i < len.length - 1 && len[i] < d) i++; const f = (d - len[i - 1]) / (len[i] - len[i - 1]); return pts[i].map((v, c) => pts[i - 1][c] + (v - pts[i - 1][c]) * f); });
  };
  lay(1, along([[1.5, -.16], [1.6, -.12], [1.62, -.05], [1.6, -.01], [1.57, 0], [0, 0]]));
  lay(2, along([[1.75, -.42], [1.92, -.36], [2, -.08], [2.02, .02], [1.99, .05], [1.95, .02], [1.9, -.16], [1.78, -.24], [0, -.26]]));
  function potProfile() {
    const pts = [], O = 150, LIP = 14, IN = ROWS - O - LIP - 24;
    for (let i = 0; i < O; i++) { const t = i / (O - 1); pts.push([cur[Math.round(t * (N - 1))] - .03 * Math.max(0, 1 - t * 28), t * h]); }
    const rim = cur[N - 1], c = rim - WALL / 2;
    for (let i = 1; i <= LIP; i++) { const a = Math.PI * i / (LIP + 1); pts.push([c + Math.cos(a) * WALL / 2, h + Math.sin(a) * WALL / 2]); }
    const floor = Math.min(.09, h * .3);
    for (let i = 0; i < IN; i++) { const y = h - (h - floor) * i / (IN - 1); pts.push([Math.max(.05, cur[Math.round(y / h * (N - 1))] - WALL), y]); }
    const last = pts.at(-1)[0];
    for (let i = 1; i <= 24; i++) pts.push([last * (1 - i / 24), floor - .012 * Math.sin(Math.PI * i / 48)]);
    lay(0, pts);
    for (let i = 0; i < N; i++) tex[at(3, i)] = cur[i];
  }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  gl.uniform1i(U("P"), 0); gl.uniform1i(U("T"), 1);

  /* ---------- the word, pressed letter by letter ---------- */
  const tc = document.createElement("canvas"), t2 = tc.getContext("2d"); let aspect = 4, text = "";
  gl.activeTexture(gl.TEXTURE1); const wordTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, wordTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  function setWord(s) {
    text = s.trim().toUpperCase();
    const font = "150px Underdog, Georgia, serif"; t2.font = font;
    const ws = [...text].map(c => t2.measureText(c).width + 12), W = Math.max(60, ws.reduce((a, b) => a + b, 0) + 50);
    tc.width = W; tc.height = 256; aspect = W / 256;
    t2.fillStyle = "#000"; t2.fillRect(0, 0, W, 256); t2.font = font; t2.fillStyle = "#fff"; t2.strokeStyle = "#fff"; t2.lineWidth = 5; t2.textAlign = "center"; t2.textBaseline = "middle"; t2.filter = "blur(2px)";
    let x = 25;
    [...text].forEach((c, i) => { t2.save(); t2.translate(x + ws[i] / 2, 128 + (i * 37 % 13 - 6)); t2.rotate((i * 53 % 11 - 5) * .012); t2.fillText(c, 0, 0); t2.strokeText(c, 0, 0); t2.restore(); x += ws[i]; });
    gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
  }
  setWord("");

  /* ---------- state ---------- */
  let shape = FORMS["Чашка"], want = profile(shape), cur = [...want], wantH = shape.h, h = wantH;
  let glaze = null, tint = [1, 1, 1], pour = 0, grow = 0, stars = false, wob = 0, held = false, spin = Math.PI, yaw = 0, speed = 2.6;
  let W = 0, H = 0, last = 0, raf = 0, seen = false, m = null;
  const FRONT = Math.PI - .24, lin = x => Math.pow(parseInt(x, 16) / 255, 2.2);

  function camera(asp, close) {
    const f = 1 / Math.tan((close ? 25 : 27) * Math.PI / 360), d = close ? 7.4 : Math.max(8.1, 9.3 / Math.max(asp, .4)), el = .46;
    const ty = close ? h * .5 : .47, e = [0, ty + Math.sin(el) * d, Math.cos(el) * d], s = Math.sin(el), c = Math.cos(el), nr = 1, fr = 40;
    // view: camera looks down by el, no roll
    const vw = (y, z) => [y * c - z * s, y * s + z * c];
    const [oy, oz] = vw(-e[1], -e[2]);
    const A = (fr + nr) / (nr - fr), B = 2 * fr * nr / (nr - fr);
    gl.uniformMatrix4fv(U("VP"), false, [f / asp, 0, 0, 0, 0, f * c, s * A, -s, 0, -f * s, c * A, -c, 0, f * oy, oz * A + B, -oz]);
    gl.uniform3fv(U("eye"), e);
    return y => { const [vy, vz] = vw(y, 0); return .5 - f * (vy + oy) / -(vz + oz) / 2; };
  }
  function draw(close) {
    const w = close || cv.width, hh = close || cv.height;
    gl.viewport(0, 0, w, hh);
    if (close) gl.clearColor(.243, .25, .267, 1); else gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    potProfile();
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ROWS, 4, 0, gl.RGBA, gl.FLOAT, tex);
    const project = camera(w / hh, close); if (!close) m = project;
    const at2 = t => cur[Math.round(t * (N - 1))], size = shape.flat ? Math.min(.62, 1.7 / aspect) : Math.min(h * .42, 2.25 * at2(.5) / aspect);
    gl.uniform1f(U("spin"), close ? FRONT : spin + yaw); gl.uniform1f(U("wob"), wob); gl.uniform1f(U("H"), h);
    gl.uniform1f(U("pour"), pour); gl.uniform3fv(U("tint"), tint); gl.uniform1f(U("speck"), glaze?.speck ? 1 : 0);
    gl.uniform1f(U("stars"), stars ? 1 : 0); gl.uniform1f(U("wordOn"), stars && text ? 1 : 0); gl.uniform1f(U("flatForm"), shape.flat ? 1 : 0);
    gl.uniform1f(U("wet"), 1 - Math.min(1, pour * 3)); gl.uniform3f(U("word"), h * .51, size, aspect);
    for (const p of [2, 1, 0]) { gl.uniform1i(U("part"), p); lathe(); }
    if (grow > .01) {
      const a = at2(.8) - .05, b = at2(.24) - .05, far = Math.max(a, b) + .62;
      gl.uniform1i(U("part"), 3); gl.uniform1f(U("grow"), grow);
      gl.uniform4f(U("hA"), a, h * .8, far, h * .95); gl.uniform4f(U("hB"), far - .05, h * .22, b, h * .24); tube();
    }
  }
  function size() {
    const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); draw();
  }
  function move(dt) {
    const k = 1 - Math.exp(-dt * 6);
    for (let i = 0; i < N; i++) cur[i] += (want[i] - cur[i]) * k;
    h += (wantH - h) * k; wob *= Math.exp(-dt * 3);
    if (glaze || held) {
      // the wheel slows down and the pot turns its face to us, then gets its handle and glaze
      speed += (0 - speed) * k;
      const gap = ((FRONT - spin) % TAU + TAU) % TAU;
      spin += speed > .9 ? speed * dt : (gap > Math.PI ? gap - TAU : gap) * (1 - Math.exp(-dt * 3.4));
      const still = speed < .9;
      grow += ((glaze && shape.handle && still ? 1 : 0) - grow) * (1 - Math.exp(-dt * 4));
      if (!glaze) pour = Math.max(0, pour - dt * 2.5);
      else if (still && (!shape.handle || grow > .8)) pour = Math.min(1, pour + dt * .62);
    } else {
      speed += (2.6 - speed) * k * .5; spin += speed * dt; yaw *= 1 - k; grow *= 1 - k; pour = Math.max(0, pour - dt * 2.5);
    }
    spin %= TAU;
  }
  function tick(t) {
    raf = 0; if (!seen) return;
    move(Math.min(.05, (t - last) / 1000)); last = t; draw(); raf = requestAnimationFrame(tick);
  }
  const settle = () => { if (!calm) return; cur = [...want]; h = wantH; wob = 0; spin = FRONT; grow = glaze && shape.handle ? 1 : 0; pour = glaze ? 1 : 0; if (W) draw(); };
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting && !calm; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(cv);

  /* ---------- fingers ---------- */
  let grab = null;
  const unit = () => H * Math.abs(m(0) - m(1)) * 1.14;
  cv.addEventListener("pointerdown", e => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left - W / 2, y = (e.clientY - b.top) / H;
    const t = (m(0) - y) / (m(0) - m(h));
    if (!glaze && (t < -.25 || t > 1.3 || Math.abs(x) > unit() * 1.7)) return;
    grab = { i: Math.max(4, Math.min(N - 1, t * N)), x: e.clientX, side: x < 0 ? -1 : 1 };
    try { cv.setPointerCapture(e.pointerId); } catch { /* the pointer is already up */ }
  });
  cv.addEventListener("pointermove", e => {
    if (!grab) return;
    const px = e.clientX - grab.x; grab.x = e.clientX;
    if (glaze) { yaw += px * .011; if (calm) draw(); return; }
    const d = px / unit() * grab.side;
    for (let i = 0; i < N; i++) want[i] = Math.max(.24, Math.min(1.42, want[i] + d * Math.exp(-(((i - grab.i) / (N * .17)) ** 2))));
    wob = Math.min(.035, wob + Math.abs(d) * .05); settle();
  });
  ["pointerup", "pointercancel"].forEach(k => cv.addEventListener(k, () => grab = null));
  document.fonts?.load("150px Underdog", "Жа").then(() => setWord(text)).catch(() => {});

  return {
    ok: true,
    form(name) { shape = FORMS[name] || FORMS["Чашка"]; want = profile(shape); wantH = shape.h; settle(); },
    decor(v) { stars = v; settle(); },
    word(s) { setWord(s); settle(); },
    hold(v) { held = v; },
    glaze(g) { if (g && g !== glaze) { pour = 0; yaw = 0; } glaze = g; if (g) tint = [1, 3, 5].map(i => lin(g.color.slice(i, i + 2))); settle(); },
    // a still of the finished piece for the request
    photo() {
      const keep = [cur, h, pour, grow, wob]; cur = [...want]; h = wantH; pour = glaze ? 1 : 0; grow = glaze && shape.handle ? 1 : 0; wob = 0;
      cv.width = cv.height = 640; draw(640); const url = cv.toDataURL("image/jpeg", .88);
      [cur, h, pour, grow, wob] = keep; if (cv.clientWidth) size();
      return url;
    }
  };
})();

fetch("data.json?v=3").then(r => { if (!r.ok) throw r.status; return r.json(); }).then(start).catch(e => {
  console.error(e);
  $("#shops").innerHTML = `<p>Не вдалося завантажити майстер-класи. Зателефонуй нам: <a href="tel:+380500350027">050 035 00 27</a></p>`;
});
$$("[data-stamp], .slabs>span").forEach(e => e.textContent && stamp(e));

function start(D) {
  const C = D.contacts;
  const list = D.workshops.filter(w => !w.newYear || D.newYear.enabled);
  const by = id => list.find(w => w.id === id);

  /* ---------- static blocks ---------- */
  $("#rate").innerHTML = `<b>${D.rating.value}</b><span>у Google,<br>${D.rating.count} відгуків</span>`;

  // wheel: fixed totals for 1 and 2 people, then a price per person. Others: one price per person.
  const rows = w => {
    const t = Object.entries(w.price.totals || {}), next = t.length + 1;
    return [...t.map(([n, v]) => [people(+n), uah(v)]), [t.length ? `Від\u00a0${next}\u00a0людей` : "Ціна", uah(w.price.perPerson) + (t.length || w.price.unit ? " <small>з\u00a0людини</small>" : "")]]
      .concat(w.decor ? [[`Декор, ${w.decor.minutes} хвилин`, "+" + uah(w.decor.price)]] : []);
  };
  $("#shops").innerHTML = list.filter(w => !w.newYear).map((w, i) => `<article class="shop${i ? "" : " shop--wide"}">
    <img class="cut" src="${w.img}" width="${w.w}" height="${w.h}" loading="lazy" alt="${esc(w.alt)}">
    <div><h3>${esc(w.name)}</h3><p class="shop__facts">${w.facts.join(". ")}</p>
    <ul class="price">${rows(w).map(([a, b]) => `<li><span>${a}</span><i></i><b>${b}</b></li>`).join("")}</ul>
    ${w.time.mode === "slots" ? `<p>На вибір: ${w.options.join(", ").toLowerCase()}.</p>` : ""}
    <p>${esc(w.note)}${w.decor ? ` Декор ${w.decor.note}.` : ""}</p>
    <a class="btn btn--ink" href="#calc" data-pick="${w.id}">Обрати<span class="vh">: ${esc(w.name)}</span></a></div></article>`).join("");

  if (D.newYear.enabled) {
    $("#new-year").hidden = false;
    $("#ny-title").textContent = D.newYear.title; stamp($("#ny-title"));
    $("#ny").innerHTML = list.filter(w => w.newYear).map(w => `<li><img class="ny__pic cut" src="${w.img}" width="${w.w}" height="${w.h}" loading="lazy" alt="${esc(w.alt)}">
      <div><h3>${esc(w.name)}</h3><p>${w.facts.join(". ")}</p><p class="ny__price">${uah(w.price.perPerson)}${w.price.unit ? ` <small>${w.price.unit}</small>` : ""}</p><a class="link" href="#calc" data-pick="${w.id}">Обрати<span class="vh">: ${esc(w.name)}</span></a></div></li>`).join("");
  }

  // photos keep their proportions, every row is filled edge to edge
  const share = sizes => {
    const out = []; let i = 0;
    for (const n of sizes) {
      const row = D.gallery.slice(i, i + n), sum = row.reduce((a, p) => a + p.w / p.h, 0);
      row.forEach(p => out.push([p.w / p.h / sum, row.length - 1])); i += n;
    }
    return out;
  };
  const m = share([2, 2, 3]), d = share([3, 4]);
  $("#wall").innerHTML = D.gallery.map((p, i) => `<figure style="--m:${m[i][0].toFixed(4)};--mg:${m[i][1]};--d:${d[i][0].toFixed(4)};--dg:${d[i][1]}"><img src="${p.img}" width="${p.w}" height="${p.h}" loading="lazy" alt="${esc(p.alt)}" style="aspect-ratio:${p.w}/${p.h}">${p.glaze && Wheel.ok ? `<a href="#stage" data-glaze="${p.glaze}">Приміряти глазур</a>` : ""}</figure>`).join("");

  $("#says").innerHTML = D.reviews.map(r => `<figure><blockquote>«${esc(r.text)}»</blockquote><figcaption>${esc(r.name)}</figcaption></figure>`).join("");
  $("#rules").innerHTML = `<p>Перенести запис безкоштовно можна не пізніше ніж за <strong>${D.rules.moveHours} години</strong>.</p>
    <p>Якщо запізнитися більше ніж на <strong>${D.rules.lateMinutes} хвилин</strong>, студія може скасувати заняття.</p>
    <p><a href="${C.offer}" target="_blank" rel="noopener">Договір оферти</a></p>`;
  $("#where").innerHTML = `<p>${esc(C.address)}</p><p><a href="tel:${C.phone}">${C.phoneText}</a></p>
    <p>Instagram: <a href="https://www.instagram.com/${C.instagram}/" target="_blank" rel="noopener">${C.instagram}</a></p>
    <a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent("BeArt, " + C.address)}" target="_blank" rel="noopener">Маршрут у Google Maps</a>`;

  /* ---------- state ---------- */
  const S = { id: list[0].id, n: 1, option: "", decor: false, word: "", glaze: "", date: "", time: "" };
  const W = () => by(S.id);
  const max = () => W().maxPeople || 99;
  const base = () => W().price.totals?.[S.n] ?? W().price.perPerson * S.n;
  const total = () => base() + (S.decor && W().decor ? W().decor.price : 0);

  /* ---------- glazes: colours of the studio's own cups ---------- */
  const glazeOf = id => D.glazes.find(g => g.id === id) || null;
  function setGlaze(id) {
    S.glaze = id; Wheel.glaze(glazeOf(id));
    $(`[name=glaze][value="${id}"]`).checked = true;
    $("#tip").textContent = id ? "Потягни, щоб повернути виріб" : "Потягни глину вбік, і форма зміниться";
  }
  $("#glazes").insertAdjacentHTML("beforeend", `<div>${[{ id: "", name: "Сира глина", color: "#b08d68" }, ...D.glazes].map((g, i) => `<label class="opt"><input type="radio" name="glaze" value="${g.id}" ${i ? "" : "checked"}><span style="--g:${g.color}" class="${g.speck ? "speck" : ""}"><i class="vh">${esc(g.name)}</i></span></label>`).join("")}</div>`);

  /* ---------- calculator ---------- */
  $("#form").hidden = false;
  const radio = (name, value, label, on) => `<label class="opt"><input type="radio" name="${name}" value="${esc(value)}" ${on ? "checked" : ""}><span>${esc(label)}</span></label>`;
  function drawPick() {
    $("#pick").innerHTML = list.map(w => radio("workshop", w.id, w.name, w.id === S.id)).join("");
  }
  function drawWorkshop() {
    const w = W(), wheel = w.id === "wheel" && Wheel.ok, o = $("#opts");
    o.hidden = !w.options;
    if (w.options) o.innerHTML = `<legend>${w.optionLabel}</legend><div>${w.options.map(x => radio("option", x, x, x === S.option)).join("")}</div>`;
    $("#wheel").hidden = $("#tip").hidden = $("#glazes").hidden = !wheel;
    const img = $("#scene-img"); img.hidden = wheel;
    if (wheel) Wheel.form(S.option); else { img.src = w.img; img.alt = w.alt; img.width = w.w; img.height = w.h; }
    $("#decor").innerHTML = w.decor ? `<label class="decor"><input type="checkbox" id="decor-on" ${S.decor ? "checked" : ""}><span>Додати декор, +${uah(w.decor.price)}<small>${w.decor.minutes} хвилин, ${w.decor.note}</small></span></label>
      <label class="word" id="word-box" ${S.decor ? "" : "hidden"}><span>Слово на виробі</span><input id="word" maxlength="10" autocomplete="off" placeholder="Жити" value="${esc(S.word)}"></label>` : "";
    $("#date-h").textContent = w.twoVisits ? "Дата першого заняття" : "Дата";
  }
  function drawSum() {
    const w = W(), fixed = w.price.totals?.[S.n], box = $("#faces");
    $("#people").textContent = S.n; $("#less").disabled = S.n <= 1; $("#more").disabled = S.n >= max();
    const show = Math.min(S.n, 8);
    while ($$("img", box).length > show) $$("img", box).pop().remove();
    for (let i = $$("img", box).length; i < show; i++) {
      const f = new Image(); f.src = `img/face-${i % 5 + 1}.webp`; f.alt = "";
      const more = $("span", box); more ? more.before(f) : box.append(f);
    }
    $("span", box)?.remove();
    if (S.n > show) box.insertAdjacentHTML("beforeend", `<span>+${S.n - show}</span>`);
    $("#sum").textContent = uah(total());
    $("#sum-line").textContent = (fixed ? people(S.n) : `${people(S.n)} × ${uah(w.price.perPerson)}`) + (S.decor && w.decor ? `, декор ${uah(w.decor.price)}` : "");
    $("#sum-note").textContent = w.id === "wheel" ? "Випал і глазур оплачуються окремо." + (S.n > 2 ? " Тривалість залежить від кількості людей." : "") : w.facts.join(". ") + ".";
    $("#book-sum").innerHTML = `${esc(w.name)}, ${people(S.n)}<br><b>${uah(total())}</b>`;
    Wheel.decor(S.decor && !!w.decor);
  }
  function pick(id) {
    S.id = id; S.option = W().options?.[0] || ""; S.decor = false; if (S.glaze) setGlaze(""); S.n = Math.min(S.n, max());
    if (S.date && !open(S.date)) S.date = "";
    fixTime(); drawWorkshop(); drawSum(); drawCal(); drawTime();
  }

  /* ---------- dates: the studio's clock is Kyiv time ---------- */
  const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
  const now = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
  const two = n => String(n).padStart(2, "0");
  const iso = x => `${x.getFullYear()}-${two(x.getMonth() + 1)}-${two(x.getDate())}`;
  const clock = x => `${two(x.getHours())}:${two(x.getMinutes())}`;
  const nice = s => new Date(s + "T12:00").toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });
  const slots = s => {
    const t = now();
    return (W().time.slots?.[new Date(s + "T12:00").getDay()] || []).filter(x => s !== iso(t) || x > clock(t));
  };
  const open = s => s >= iso(now()) && !D.closedDays.includes(new Date(s + "T12:00").getDay()) && (W().time.mode === "agree" || slots(s).length > 0);
  let month = new Date(now().getFullYear(), now().getMonth(), 1);
  function fixTime() {
    if (!S.date || W().time.mode === "agree") { S.time = ""; return; }
    const t = slots(S.date);
    if (t.length === 1) S.time = t[0]; else if (!t.includes(S.time)) S.time = "";
  }
  function drawCal() {
    const y = month.getFullYear(), mo = month.getMonth(), t = now(), off = (y - t.getFullYear()) * 12 + mo - t.getMonth();
    const arrow = (dir, label, path, dis) => `<button type="button" data-month="${dir}" aria-label="${label}" ${dis ? "disabled" : ""}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg></button>`;
    let h = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map(x => `<span>${x}</span>`).join("") + "<i></i>".repeat((month.getDay() + 6) % 7);
    for (let i = 1; i <= new Date(y, mo + 1, 0).getDate(); i++) {
      const v = iso(new Date(y, mo, i));
      h += `<button type="button" data-date="${v}" aria-pressed="${S.date === v}" aria-label="${nice(v)}" ${open(v) ? "" : "disabled"}>${i}</button>`;
    }
    $("#cal").innerHTML = `<div class="cal__top">${arrow(-1, "Попередній місяць", "M12.500 4 6 10l6.500 6", off <= 0)}<span aria-live="polite">${MONTHS[mo]} ${y}</span>${arrow(1, "Наступний місяць", "M7.500 4 14 10l-6.500 6", off >= 11)}</div><div class="cal__g">${h}</div>`;
  }
  function drawTime() {
    $("#time").innerHTML = W().time.mode === "agree" ? "<p>Час узгодимо в повідомленні</p>"
      : !S.date ? "<p>Спершу обери дату</p>"
      : `<div class="slots">${slots(S.date).map(x => `<button type="button" data-time="${x}" aria-pressed="${S.time === x}">${x}</button>`).join("")}</div>`;
  }

  /* ---------- events ---------- */
  const fail = (k, text) => { $(`#err-${k}`).textContent = text || ""; $(`#in-${k}`)?.setAttribute("aria-invalid", !!text); };
  const refocus = sel => $(sel)?.focus({ preventScroll: true });
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-pick],[data-glaze]"); if (!a) return;
    if (a.dataset.glaze) {
      if (!$("#done").hidden) reset();
      if (S.id !== "wheel") { pick("wheel"); drawPick(); }
      if (!glazeOf(S.glaze)) { S.option = "Чашка"; $('[name=option][value="Чашка"]').checked = true; Wheel.form(S.option); }
      setTimeout(() => setGlaze(a.dataset.glaze), calm ? 0 : 700); return;
    }
    if (!$("#done").hidden) reset();
    pick(a.dataset.pick); drawPick();
  });
  $("#form").addEventListener("change", e => {
    const t = e.target;
    if (t.name === "workshop") { if (!$("#done").hidden) reset(); pick(t.value); }
    else if (t.name === "option") { S.option = t.value; if (S.id === "wheel") Wheel.form(S.option); }
    else if (t.id === "decor-on") { S.decor = t.checked; $("#word-box").hidden = !S.decor; drawSum(); }
    else if (t.name === "glaze") setGlaze(t.value);
  });
  $("#decor").addEventListener("focusin", e => e.target.id === "word" && Wheel.hold(true));
  $("#decor").addEventListener("focusout", () => Wheel.hold(false));
  $("#decor").addEventListener("input", e => { if (e.target.id === "word") { S.word = e.target.value; Wheel.word(S.word); } });
  $("#less").addEventListener("click", () => { S.n = Math.max(1, S.n - 1); drawSum(); });
  $("#more").addEventListener("click", () => { S.n = Math.min(max(), S.n + 1); drawSum(); });
  $("#cal").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.month) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1); drawCal(); refocus(`[data-month="${b.dataset.month}"]`); return; }
    S.date = b.dataset.date; fixTime(); fail("date"); if (S.time) fail("time");
    drawCal(); drawTime(); refocus(`[data-date="${S.date}"]`);
  });
  $("#time").addEventListener("click", e => {
    const b = e.target.closest("[data-time]"); if (!b) return;
    S.time = b.dataset.time; fail("time"); drawTime(); refocus(`[data-time="${S.time}"]`);
  });
  ["name", "phone"].forEach(k => $(`#in-${k}`).addEventListener("input", () => fail(k)));

  // 0501234567, 380501234567 and +380 50 123 45 67 are the same number
  const phone = () => {
    const x = $("#in-phone").value.replace(/\D/g, "").replace(/^(380|80|0)/, "");
    return /^[1-9]\d{8}$/.test(x) ? `+380 ${x.slice(0, 2)} ${x.slice(2, 5)} ${x.slice(5, 7)} ${x.slice(7)}` : "";
  };

  /* ---------- request ---------- */
  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    if (!$("#done").hidden) return;
    const slotsMode = W().time.mode === "slots";
    if (S.date && !open(S.date)) { S.date = ""; S.time = ""; drawCal(); drawTime(); }
    if (S.time && !slots(S.date).includes(S.time)) { S.time = ""; drawTime(); }
    const bad = [["date", !S.date && "Обери дату"], ["time", slotsMode && S.date && !S.time && "Обери час"], ["name", !$("#in-name").value.trim() && "Впиши ім'я"], ["phone", !phone() && "Впиши номер повністю, наприклад 050 000 00 00"]];
    bad.forEach(([k, t]) => fail(k, t));
    const first = bad.find(x => x[1]);
    if (!first) return send();
    const el = { date: $("#cal"), time: $("#time") }[first[0]] || $(`#in-${first[0]}`);
    el.scrollIntoView({ block: "center" });
    (el.matches("input") ? el : $("button:not(:disabled)", el))?.focus({ preventScroll: true });
  });

  function send() {
    // Demo: nothing leaves the page, this only draws the message the owner would get.
    const w = W(), name = $("#in-name").value.trim(), note = $("#in-note").value.trim();
    const shot = w.id === "wheel" ? Wheel.photo() : "";
    const when = nice(S.date) + ", " + (S.time || "час узгодити");
    const lines = [["Майстер-клас", w.name], w.options && [w.optionLabel, S.option.toLowerCase()], ["Людей", S.n], w.decor && ["Декор", S.decor ? "так, " + w.decor.note : "ні"], w.decor && S.decor && S.word.trim() && ["Слово", S.word.trim()], shot && S.glaze && ["Глазур", glazeOf(S.glaze).name.toLowerCase()],
      [w.twoVisits ? "Перше заняття" : "Коли", when], ["Ім'я", name], ["Телефон", phone()], note && ["Коментар", note], ["Сума", uah(total())]].filter(Boolean);
    const box = $("#done"), at = clock(new Date());
    $("#book-app").hidden = true; box.hidden = false;
    box.innerHTML = `<div><h3>Дякуємо, ${esc(name)}!</h3><p>${esc(w.name)}: ${esc(when)}.</p><p>Це заявка. Майстриня підтвердить час і вільні місця</p><button class="link" type="button" id="again">Заповнити ще одну заявку</button></div>
      <div><p class="done__cap">Приклад: так заявка приходить вам</p>
      <div class="tg"><div class="tg__top"><img src="img/logo.webp" width="40" height="40" alt=""><span>BeArt, заявки<small>бот</small></span></div>
      <div class="tg__chat"><div class="tg__msg">${shot ? `<img class="tg__shot" src="${shot}" width="640" height="640" alt="Виріб, який клієнт зліпив на сайті">` : ""}<b>Нова заявка</b>${lines.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join("")}${w.id === "wheel" ? "<p>Випал і глазур окремо</p>" : ""}<time>${at}</time></div><div id="kb" aria-live="polite"></div></div></div></div>`;
    const kb = $("#kb"), ask = () => kb.innerHTML = `<div class="tg__kb"><button type="button" data-a="прийнято">Прийняти</button><button type="button" data-a="відхилено">Відхилити</button></div>`;
    ask();
    kb.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return;
      if (!b.dataset.a) { ask(); $("button", kb).focus(); return; }
      kb.innerHTML = `<div class="tg__ans"><b>Заявку ${b.dataset.a}</b><p>${esc(name)}, ${esc(when)}</p></div><button type="button" class="tg__undo">Змінити рішення</button>`;
      $("button", kb).focus();
    });
    $("#again").addEventListener("click", () => { reset(); $("#book").scrollIntoView(); });
    $("#book-h").focus({ preventScroll: true });
    $("#book").scrollIntoView();
  }
  function reset() {
    $("#done").hidden = true; $("#done").innerHTML = ""; $("#book-app").hidden = false;
    S.date = S.time = ""; $("#in-note").value = ""; drawCal(); drawTime();
  }

  drawPick(); pick(S.id);
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

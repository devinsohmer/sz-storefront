import { DESK_FS, DESK_VS, INK_FS, INK_VS, PAPER_FS, PAPER_VS, PEN_FS, PEN_VS } from './shaders';

export type Phase = 'ready' | 'striking' | 'tearing' | 'open';
export interface Layout { cx: number; cy: number; mpp: number } // print centre in css px, metres per css px

const PW = 0.512, PH = 0.6827;
const BAND: [number, number] = [0.3, 0.53];      // slice of the page that can hold ink
const HEAD = { x0: 0.092, x1: 0.93, y: 0.4245 };  // the words SCHEDULE I, in page units
const BINS = 40, TURN = 0.026, PAGE_Y = -0.008;
const REACH = 0.030;                               // ink falloff radius, metres

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const outQuint = (x: number) => 1 - (1 - x) ** 5;

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

export class Redline {
  phase: Phase = 'ready';
  onPhase?: (p: Phase) => void;
  frames: number[] = [];
  private gl: WebGL2RenderingContext;
  private prog: Record<'desk' | 'paper' | 'ink' | 'pen', Prog>;
  private tex: Record<string, WebGLTexture> = {};
  private inkFbo: WebGLFramebuffer;
  private inkSize: [number, number];
  private grid!: { vao: WebGLVertexArrayObject; n: number };
  private quad!: WebGLVertexArrayObject;
  private bufs: WebGLBuffer[] = [];
  private vaos: WebGLVertexArrayObject[] = [];
  private view = [0, 0, 1, 1];
  private lay: Layout = { cx: 0, cy: 0, mpp: 1 };
  private frame = [0, 0, 1, 1];
  private raf = 0;
  private t0 = 0; private last = 0;
  private inkT = 0;               // seconds of ink time; only runs while something is wet or moving
  private wetUntil = 0;
  private lamp = 0.2; private lampTo = 0.2;
  private pen = { x: 0, y: 0, tx: 0, ty: 0, lift: 0.018, liftTo: 0.018, a: 1 };
  private prev: [number, number] | null = null;
  private hits = new Float32Array(BINS); private ys = new Float32Array(BINS);
  private auto: { t: number; from: number; to: number; dur: number; then?: () => void } | null = null;
  private tearT = -1; private rip = 0; private curl = 0;
  private half = new Float32Array(8);
  private seen = true; private dead = false; private touched = false; private hintAt = Infinity;

  static async create(canvas: HTMLCanvasElement, tall: boolean, base = '/redline/') {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl2');
    const load = (f: string) => new Promise<HTMLImageElement>((ok, no) => {
      const i = new Image();
      let objectUrl = '';
      const release = () => { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = ''; } };
      i.onload = () => i.decode().then(() => { release(); ok(i); }, () => { release(); ok(i); });
      i.onerror = (e) => { release(); no(e); };
      // through a blob, so the textures count as ours wherever the page is framed
      fetch(base + f)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(f))))
        .then((b) => { objectUrl = URL.createObjectURL(b); i.src = objectUrl; }, no);
    });
    const k = tall ? 'tall' : 'wide';
    const [a, b, print, fibre, pen] = await Promise.all([`${k}A.webp`, `${k}B.webp`, 'page.webp', 'paper.webp', 'marker.webp'].map(load));
    return new Redline(canvas, gl, tall, { a, b, print, fibre, pen });
  }

  private constructor(private canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, tall: boolean, img: Record<string, HTMLImageElement>) {
    this.gl = gl;
    this.frame = tall ? [-0.32, -0.826, 0.64, 1.4] : [-1.122, -0.5, 1.7, 1.0];
    const mk = (vs: string, fs: string): Prog => {
      const p = gl.createProgram()!;
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
      }
      gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 0, 'g'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
      const u: Prog['u'] = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i)!.name; u[nm.replace('[0]', '')] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    this.prog = { desk: mk(DESK_VS, DESK_FS), paper: mk(PAPER_VS, PAPER_FS), ink: mk(INK_VS, INK_FS), pen: mk(PEN_VS, PEN_FS) };

    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    for (const [k, i] of Object.entries(img)) {
      const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
      const wrap = k === 'fibre' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso && k === 'print') gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      this.tex[k] = t;
    }
    this.inkSize = [1024, 320];
    this.tex.ink = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.tex.ink);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...this.inkSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.inkFbo = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.inkFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex.ink, 0);
    this.tex.tear = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.tex.tear);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const buf = (data: number[], idx?: number[]) => {
      const vao = gl.createVertexArray()!; gl.bindVertexArray(vao);
      this.vaos.push(vao);
      const vb = gl.createBuffer()!; this.bufs.push(vb);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (idx) {
        const ib = gl.createBuffer()!; this.bufs.push(ib);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      }
      return vao;
    };
    this.quad = buf([-1, -1, 1, -1, -1, 1, 1, 1]);
    const nx = 128, ny = 22, v: number[] = [], ix: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, (j / ny) ** 1.7);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    this.grid = { vao: buf(v, ix), n: ix.length };
    this.wipe();
  }

  /* ---------- outside controls ---------- */
  resize(w: number, h: number, dpr: number, lay: Layout) {
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.lay = lay;
    const m = lay.mpp; this.view = [(w / 2 - lay.cx) * m, (lay.cy - h / 2) * m, (w / 2) * m, (h / 2) * m];
    this.wake();
  }
  visible(v: boolean) { this.seen = v; if (v) this.wake(); else { cancelAnimationFrame(this.raf); this.raf = 0; } }
  lean(x: number) { this.lampTo = clamp(x, 0.06, 0.94); this.wake(); }
  /** After a beat, the marker starts the line itself so nobody has to guess. */
  hint(delay: number) { this.hintAt = performance.now() + delay; this.wake(); }
  strike() { if (this.phase === 'ready' || this.phase === 'striking') { this.touched = true; this.run(0.95); } }
  /** Jump straight to the finished state: reduced motion, or a visitor who already struck it. */
  finish() {
    this.touched = true; this.hintAt = Infinity; this.auto = null;
    for (let i = 0; i < 40; i++) this.ink(HEAD.x0 + ((HEAD.x1 - HEAD.x0) * i) / 39, HEAD.y + Math.sin(i * 0.4) * 0.002);
    this.inkT += 9; this.setTear(); this.tearT = 99; this.set('open'); this.wake();
  }
  reset() { this.wipe(); this.touched = true; this.set('ready'); this.wake(); }
  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    const gl = this.gl;
    if (gl.isContextLost()) return;
    for (const tex of Object.values(this.tex)) gl.deleteTexture(tex);
    gl.deleteFramebuffer(this.inkFbo);
    for (const prog of Object.values(this.prog)) gl.deleteProgram(prog.p);
    for (const vao of this.vaos) gl.deleteVertexArray(vao);
    for (const buf of this.bufs) gl.deleteBuffer(buf);
    this.tex = {};
    this.vaos = [];
    this.bufs = [];
  }

  /* ---------- pointer, in css px ---------- */
  down(x: number, y: number) {
    if (this.phase !== 'ready' && this.phase !== 'striking') return false;
    const [u, v] = this.toPage(x, y);
    const onLine = u > -0.03 && u < 1.03 && Math.abs(v - HEAD.y) < 0.1;
    // Picked up by its barrel instead: keep the nib where it is and move it by the same amount.
    const [tx, ty] = this.toPage(...this.toCss(this.pen.tx, this.pen.ty)), du = u - tx, dv = v - ty;
    const onBarrel = du > -0.02 && du < 0.45 && dv < 0.02 && dv > -0.32;
    if (!onLine && !onBarrel) return false;
    this.grip = onLine ? [0, 0] : [du, dv];
    this.touched = true; this.auto = null; this.prev = null; this.pen.liftTo = 0; this.set('striking'); this.move(x, y); return true;
  }
  move(x: number, y: number) {
    if (this.phase !== 'striking') return;
    const [pu, pv] = this.toPage(x, y), u = pu - this.grip[0], v = pv - this.grip[1]; const vv = HEAD.y + clamp(v - HEAD.y, -0.05, 0.05);
    this.ink(clamp(u, 0.03, 0.97), vv); this.lampTo = clamp(u, 0.1, 0.9); this.wake();
  }
  up() {
    if (this.phase !== 'striking') return;
    this.prev = null; this.pen.liftTo = 0.018;
    if (this.done() > 0.12 && !this.auto) this.checkDone();
    this.wake();
  }

  /* ---------- insides ---------- */
  private set(p: Phase) { if (p !== this.phase) { this.phase = p; this.onPhase?.(p); } }
  private world(u: number, v: number): [number, number] {
    const x = (u - 0.5) * PW, y = (0.5 - v) * PH, c = Math.cos(TURN), s = Math.sin(TURN);
    return [c * x - s * y, s * x + c * y + PAGE_Y];
  }
  private grip: [number, number] = [0, 0];
  private toCss(x: number, y: number): [number, number] { return [this.lay.cx + x / this.lay.mpp, this.lay.cy - y / this.lay.mpp]; }
  private toPage(px: number, py: number): [number, number] {
    const x = (px - this.lay.cx) * this.lay.mpp, y = (this.lay.cy - py) * this.lay.mpp - PAGE_Y, c = Math.cos(TURN), s = Math.sin(TURN);
    return [(c * x + s * y) / PW + 0.5, 0.5 - (-s * x + c * y) / PH];
  }
  private wipe() {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.inkFbo); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.hits.fill(0); this.ys.fill(HEAD.y); this.inkT = 0; this.wetUntil = 0; this.tearT = -1; this.rip = 0; this.curl = 0; this.half.fill(0);
    this.half[2] = this.half[6] = 0.002; this.auto = null; this.prev = null; this.lampTo = 0.2;
    const [x, y] = this.world(HEAD.x0 - 0.005, HEAD.y); Object.assign(this.pen, { x, y, tx: x, ty: y, lift: 0.018, liftTo: 0.018, a: 1 });
    this.uploadTear(new Float32Array(256).fill(HEAD.y));
  }
  private uploadTear(d: Float32Array) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex.tear); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 256, 1, 0, gl.RED, gl.FLOAT, d);
  }
  private ink(u: number, v: number) {
    const gl = this.gl, q = this.prog.ink, a = this.prev ?? [u, v];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.inkFbo); gl.viewport(0, 0, ...this.inkSize);
    gl.useProgram(q.p); gl.bindVertexArray(this.quad); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform4f(q.u.uSeg, a[0] * PW, a[1] * PH, u * PW, v * PH); gl.uniform1f(q.u.uR, REACH);
    gl.uniform1f(q.u.uBorn, clamp(this.inkT / 40)); gl.uniform2f(q.u.uBand, ...BAND);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendEquation(gl.FUNC_ADD);
    const bin = (x: number) => ((x - HEAD.x0) / (HEAD.x1 - HEAD.x0)) * BINS;
    const lo = Math.min(a[0], u), hi = Math.max(a[0], u);
    for (let i = Math.max(0, Math.floor(bin(lo))); i <= Math.min(BINS - 1, Math.floor(bin(hi))); i++) {
      const y = hi - lo < 1e-4 ? v : a[1] + (v - a[1]) * clamp((HEAD.x0 + ((i + 0.5) / BINS) * (HEAD.x1 - HEAD.x0) - a[0]) / (u - a[0]));
      this.ys[i] = this.hits[i] ? this.ys[i] * 0.6 + y * 0.4 : y; this.hits[i] = 1;
    }
    this.prev = [u, v]; [this.pen.tx, this.pen.ty] = this.world(u, v); this.wetUntil = this.inkT + 6;
  }
  private done() { let n = 0; for (const h of this.hits) n += h; return n / BINS; }
  private checkDone() { if (this.done() >= 0.7) this.run(0.35); }
  /** Draw whatever is still missing, then rip. */
  private run(dur: number) {
    let first = this.hits.indexOf(0); if (first < 0) first = BINS;
    const from = HEAD.x0 + (first / BINS) * (HEAD.x1 - HEAD.x0) - (first ? 0.01 : 0);
    this.hintAt = Infinity; this.set('striking');
    this.auto = { t: 0, from, to: 0.955, dur: Math.max(0.12, dur * (1 - first / BINS)), then: () => this.startTear() };
    this.prev = first ? [from, this.ys[first - 1]] : null; this.wake(); // carry on from where the visitor stopped, no gap
  }
  private startTear() { this.setTear(); this.tearT = -0.24; this.pen.liftTo = 0.03; this.set('tearing'); }
  private setTear() {
    // follow the line the visitor actually drew, then roughen it the way paper goes
    const d = new Float32Array(256); let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
    const oct = [9, 23, 61, 128].map((n) => Float32Array.from({ length: n + 2 }, rnd));
    const sm = this.ys.map((_, i, a) => { let s = 0, c = 0; for (let k = -4; k <= 4; k++) { const j = clamp(i + k, 0, BINS - 1); s += a[j]; c++; } return s / c; });
    for (let i = 0; i < 256; i++) {
      const u = i / 255, b = clamp((u - HEAD.x0) / (HEAD.x1 - HEAD.x0)) * (BINS - 1), k = Math.min(BINS - 2, Math.floor(b));
      let y = sm[k] + (sm[k + 1] - sm[k]) * (b - k);
      oct.forEach((o, n) => { const f = u * (o.length - 2), j = Math.floor(f), t = f - j, w = t * t * (3 - 2 * t); y += (o[j] * (1 - w) + o[j + 1] * w) * [0.016, 0.009, 0.0055, 0.003][n]; });
      d[i] = y;
    }
    this.uploadTear(d);
  }

  private wake() { if (!this.raf && this.seen && !this.dead) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }

  private tick = (now: number) => {
    this.raf = 0; if (this.dead || !this.seen) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    if (this.last) { this.frames.push(now - this.last); if (this.frames.length > 600) this.frames.shift(); }
    this.last = now; this.t0 += dt; let busy = false;

    if (!this.touched && now >= this.hintAt && !this.auto) {
      this.hintAt = Infinity; this.pen.liftTo = 0; this.prev = null;
      this.auto = { t: -0.18, from: HEAD.x0 - 0.02, to: HEAD.x0 + 0.17, dur: 0.6, then: () => { this.pen.liftTo = 0.018; this.prev = null; } };
    }
    if (this.hintAt < Infinity && !this.touched) busy = true;
    if (this.auto) {
      const a = this.auto; a.t += dt; this.pen.liftTo = 0;
      if (a.t >= 0) {
        const k = clamp(a.t / a.dur), u = a.from + (a.to - a.from) * inOut(k) , wob = Math.sin(u * 9) * 0.0035 - (u - 0.5) * 0.008;
        this.ink(u, HEAD.y + wob); if (this.touched) this.lampTo = clamp(u, 0.1, 0.85);
        if (k >= 1) { this.auto = null; a.then?.(); }
      }
      busy = true;
    }
    if (this.tearT > -1 && this.tearT < 90) {
      this.tearT += dt; const t = this.tearT; busy = true;
      this.pose(t); if (t > 1.75) { this.pose(99); this.tearT = 99; this.set('open'); }
    } else if (this.tearT >= 90) this.pose(99);

    if (this.inkT < this.wetUntil || busy) { this.inkT += dt; busy = true; }
    const ease = (a: number, b: number, r: number) => a + (b - a) * (1 - Math.exp(-dt * r));
    this.lamp = ease(this.lamp, this.lampTo, 4.5); if (Math.abs(this.lamp - this.lampTo) > 0.002) busy = true;
    const p = this.pen; p.x = ease(p.x, p.tx, 40); p.y = ease(p.y, p.ty, 40); p.lift = ease(p.lift, p.liftTo, 14);
    if (Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) + Math.abs(p.lift - p.liftTo) > 0.0004) busy = true;

    this.draw(); if (busy) this.raf = requestAnimationFrame(this.tick); else this.last = 0;
  };

  private pose(t: number) {
    const rip = clamp(t / 0.62), sl = clamp((t - 0.42) / 1.25), g = outQuint(sl);
    this.rip = rip * rip * (3 - 2 * rip); this.curl = clamp(t / 0.3) * (1 - 0.42 * g);
    const h = this.half;
    h[0] = 0.020 * g; h[1] = 0.262 * g; h[2] = 0.002 + 0.016 * Math.sin(Math.PI * clamp(sl * 1.1)) + 0.004 * g; h[3] = 0.018 * this.rip * (1 - g) - 0.052 * g;
    h[4] = -0.014 * g; h[5] = -0.352 * g; h[6] = 0.002 + 0.020 * Math.sin(Math.PI * clamp(sl * 1.1)) + 0.004 * g; h[7] = -0.020 * this.rip * (1 - g) + 0.040 * g;
    const k = clamp((t + 0.1) / 0.7); this.pen.a = t > 90 ? 0 : 1 - k * k; if (t > 0) { this.pen.tx += 0.006; this.pen.ty += 0.004; }
  }

  private bind(q: Prog, name: string, t: string, unit: number) {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.tex[t]); gl.uniform1i(q.u[name], unit);
  }
  private common(q: Prog) {
    const gl = this.gl; gl.useProgram(q.p); gl.uniform4fv(q.u.uView, this.view); this.bind(q, 'uTear', 'tear', 0);
    gl.uniform1f(q.u.uLamp, this.lamp); gl.uniform4fv(q.u.uHalf, this.half); gl.uniform1f(q.u.uRip, this.rip);
    gl.uniform1f(q.u.uCurl, this.curl); gl.uniform1f(q.u.uTurn, TURN); gl.uniform2f(q.u.uPage, 0, PAGE_Y);
  }
  private draw() {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.BLEND);
    const d = this.prog.desk; this.common(d); this.bind(d, 'uA', 'a', 1); this.bind(d, 'uB', 'b', 2); gl.uniform4fv(d.u.uFrame, this.frame);
    gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const p = this.prog.paper; this.common(p); this.bind(p, 'uPrint', 'print', 1); this.bind(p, 'uFibre', 'fibre', 2); this.bind(p, 'uInk', 'ink', 3);
    gl.uniform1f(p.u.uNow, this.inkT); gl.bindVertexArray(this.grid.vao);
    for (const side of [1, 0]) { gl.uniform1i(p.u.uSide, side); gl.drawElements(gl.TRIANGLES, this.grid.n, gl.UNSIGNED_SHORT, 0); }
    if (this.pen.a > 0.01) {
      const m = this.prog.pen, k = this.pen, lx = this.lamp * 1.04 - 0.52; gl.useProgram(m.p); gl.uniform4fv(m.u.uView, this.view); this.bind(m, 'uTex', 'pen', 1);
      gl.bindVertexArray(this.quad); gl.uniform1f(m.u.uAlpha, k.a);
      const sx = (-(lx - k.x) / 0.46) * k.lift, sy = (-(0.4 - k.y) / 0.46) * k.lift;
      gl.uniform1f(m.u.uShade, 1); gl.uniform4f(m.u.uPen, k.x + sx, k.y + sy, 0.27, 0); gl.uniform1f(m.u.uSpin, -0.62 + (lx - k.x) * -0.5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.uniform1f(m.u.uShade, 0); gl.uniform4f(m.u.uPen, k.x, k.y + k.lift * 0.5, 0.27, 0); gl.uniform1f(m.u.uSpin, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
}

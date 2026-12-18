// A hijab hanging from the rail, simulated and lit live. No libraries: a small cloth solver on the
// CPU and three WebGL2 shaders. One unit is the length of the cloth.

export const FABRICS = {
  'Chiffon': { opacity: 0.5, crinkle: 0, weave: 0.25, sheen: 0.5, gloss: 0.08, wind: 0.85, stiff: 0.05 },
  'Crushed': { opacity: 0.96, crinkle: 1, weave: 0.1, sheen: 0.35, gloss: 0.1, wind: 0.7, stiff: 0.05 },
  'Malaysian Cotton': { opacity: 1, crinkle: 0, weave: 1, sheen: 0.18, gloss: 0, wind: 0.5, stiff: 0.14 },
  'Malaysian Chiffon': { opacity: 0.8, crinkle: 0, weave: 0.3, sheen: 0.75, gloss: 0.3, wind: 0.8, stiff: 0.05 },
}

const NX = 105
const NY = 57
const COUNT = NX * NY

const clothVertex = `#version 300 es
layout(location=0) in vec3 position; layout(location=1) in vec3 normal; layout(location=2) in vec2 uv;
uniform vec4 frame; uniform vec4 fall; out vec3 n; out vec2 w;
void main() {
  vec2 p = position.xy * fall.xy + fall.zw;
  n = normal; w = uv;
  gl_Position = vec4(frame.xy + p * frame.zw, 0.5 - position.z, 1.0);
}`
const clothFragment = `#version 300 es
precision highp float;
in vec3 n; in vec2 w; out vec4 color;
uniform vec3 tint; uniform vec4 look; uniform vec2 shine; uniform float behind; uniform float px;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float ridge(vec2 p) { return 1.0 - abs(noise(p) * 2.0 - 1.0); }
void main() {
  vec3 m = normalize(n); m = normalize(vec3(m.xy * smoothstep(0.0, 0.22, abs(m.z)) , abs(m.z) + 0.04));
  if (look.y > 0.01) {
    vec2 q = w + noise(w * vec2(5, 3)) * 0.05;
    float h = ridge(q * vec2(34, 5)) * 0.55 + ridge(q * vec2(70, 13)) * 0.3 + ridge(q * vec2(20, 12) + 7.0) * 0.3;
    m = normalize(m - vec3(dFdx(h), -dFdy(h), 0.0) * look.y * 6.0 / px);
  }
  vec2 t = w * 190.0; vec2 wide = fwidth(t);
  float thread = (sin(t.x * 6.283) * sin(t.y * 6.283)) * look.z * clamp(1.0 - max(wide.x, wide.y) * 1.6, 0.0, 1.0);
  float facing = mix(0.42, 1.0, smoothstep(0.0, 0.75, m.z));
  float alpha = 1.0 - pow(1.0 - min(look.x, 0.999), 1.0 / facing);
  vec3 light = normalize(vec3(-0.55, 0.5, 0.72));
  float lit = max(dot(m, light) * 0.72 + 0.28, 0.0);
  float edge = pow(1.0 - m.z, 2.6) * smoothstep(0.0, 0.3, m.z);
  vec3 base = tint * tint;
  vec3 c = base * (0.4 + lit * 0.95) * (1.0 + thread * 0.22);
  c += mix(base, vec3(1), 0.35) * edge * look.w * 0.42;
  c += vec3(1.0, 0.96, 0.9) * pow(max(dot(m, normalize(light + vec3(0, 0, 1))), 0.0), 26.0) * shine.x * 0.5;
  c *= mix(1.0, 0.72, behind) * (1.0 - 0.28 * exp(-w.y * 26.0));
  color = vec4(sqrt(clamp(c, 0.0, 1.0)), 1.0) * alpha * mix(1.0, 0.8, behind);
}`
const flatFragment = `#version 300 es
precision highp float; in vec3 n; in vec2 w; out vec4 color; void main() { color = vec4(1); }`
const quadVertex = `#version 300 es
out vec2 v; void main() { v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; gl_Position = vec4(v * 2.0 - 1.0, 0, 1); }`
const blurFragment = `#version 300 es
precision highp float; in vec2 v; out vec4 color; uniform sampler2D image; uniform vec2 step_; uniform vec4 ink;
void main() {
  if (ink.a > 0.0) { color = vec4(ink.rgb, 1.0) * texture(image, v).r * ink.a; return; }
  float sum = 0.0, all = 0.0;
  for (int i = -9; i <= 9; i++) { float g = exp(-float(i * i) / 32.0); sum += texture(image, v + step_ * float(i)).r * g; all += g; }
  color = vec4(sum / all);
}`

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

/**
 * place(width, height) says where the cloth hangs, in CSS pixels: { x, y, width, length }.
 * Returns null when WebGL2 is missing, so the page can show a still picture instead.
 */
export function hangCloth(canvas, { fabric, color, place }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true })
  if (!gl) return null

  const program = (vertex, fragment) => {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, source)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'Shader failed')
    const at = {}
    return { use: () => gl.useProgram(p), at: (name) => (at[name] ??= gl.getUniformLocation(p, name)) }
  }
  let cloth, flat, blur
  try {
    cloth = program(clothVertex, clothFragment)
    flat = program(clothVertex, flatFragment)
    blur = program(quadVertex, blurFragment)
  } catch {
    return null
  }

  // ---- The cloth itself -------------------------------------------------------------------------
  const pos = new Float32Array(COUNT * 3)
  const old = new Float32Array(COUNT * 3)
  const normal = new Float32Array(COUNT * 3)
  const uv = new Float32Array(COUNT * 2)
  const index = new Uint16Array((NX - 1) * (NY - 1) * 6)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let links = []
  let spot = null
  let look = { ...FABRICS[fabric] }
  let goal = look
  let tint = rgb(color)
  let tintGoal = tint
  let gust = 0

  // Uneven folds that fan out and drift a little as they fall, the way a gathered scarf hangs.
  const pleat = (u, d) => (0.62 + 0.38 * Math.sin(u * 7 + 1 + d)) * Math.sin(u * 27 + 2.4 * Math.sin(u * 4.4 + 0.6) + 0.5 * Math.sin(d * 2.6 + u * 3))
    + 0.2 * Math.sin(u * 55 + 2 * Math.sin(u * 9)) * Math.max(0, 1 - d * 1.4)
  const HEM = 0.4 // how far the hem slants from one side to the other

  function build(ratio) { // gathered width on the rail, against the length
    const list = []
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i
        const u = i / (NX - 1) - 0.5
        const d = (j / (NY - 1)) * (1 - HEM / 2 + u * HEM)
        const open = Math.min(1, d / 0.2)
        pos[k * 3] = u * ratio * (1 + 0.2 * (1 - Math.exp(-d * 3))) + 0.02 * d * Math.sin(d * 4 + u * 4)
        pos[k * 3 + 1] = -d + (pleat(u, 0) + 0.7) * 0.006 * Math.max(0, 1 - d * 30)
        pos[k * 3 + 2] = 0.03 + (pleat(u, d) + 0.85) * ratio * 0.078 * (0.3 + 0.7 * open * open * (3 - 2 * open)) * (1 + d * 0.25)
        uv[k * 2] = (u + 0.5) * ratio * 1.9
        uv[k * 2 + 1] = d
      }
    }
    old.set(pos)
    // The draped shape is the cloth's shape at rest, so it keeps its folds instead of puffing out.
    const link = (a, b, pull) => list.push([a, b, Math.hypot(...[0, 1, 2].map((c) => pos[a * 3 + c] - pos[b * 3 + c])), pull])
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i
        if (j && i < NX - 1) link(k, k + 1, 1)
        if (j < NY - 1) link(k, k + NX, 1)
        if (i < NX - 1 && j < NY - 1) { link(k, k + NX + 1, 0.25); link(k + 1, k + NX, 0.25) }
        if (j && i < NX - 4) link(k, k + 4, -1) // how firmly it holds a fold
      }
    }
    links = { a: Int32Array.from(list, (l) => l[0]), b: Int32Array.from(list, (l) => l[1]), rest: Float32Array.from(list, (l) => l[2]), pull: Float32Array.from(list, (l) => l[3]) }
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW)
  }

  let clock = 0
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: 0 }

  const cap = (v) => Math.max(-0.03, Math.min(0.03, v))

  function move() {
    clock += 1 / 60
    gust *= 0.982
    const breeze = (0.000021 + 0.000014 * Math.sin(clock * 0.31) + gust) * look.wind
    for (let k = NX; k < COUNT; k++) {
      const o = k * 3
      const x = pos[o], y = pos[o + 1], z = pos[o + 2]
      let vx = (x - old[o]) * 0.982, vy = (y - old[o + 1]) * 0.982, vz = (z - old[o + 2]) * 0.97
      vx += breeze * (Math.sin(clock * 0.9 + y * 4) * 0.8 + Math.sin(clock * 1.7 + x * 5) * 0.35) * -y
      vz += breeze * 1.5 * Math.sin(clock * 1.4 + x * 8 + y * 5)
      if (pointer.on > 0.01) {
        const dx = x - pointer.x, dy = y - pointer.y
        const near = Math.exp(-(dx * dx + dy * dy) / 0.022) * pointer.on
        vx += pointer.vx * near * 0.16
        vy += pointer.vy * near * 0.07
        vz -= Math.hypot(pointer.vx, pointer.vy) * near * 0.1
      }
      old[o] = x; old[o + 1] = y; old[o + 2] = z
      pos[o] = x + cap(vx); pos[o + 1] = y + cap(vy) - 0.00024; pos[o + 2] = z + cap(vz)
    }
    pointer.vx *= 0.86; pointer.vy *= 0.86; pointer.on *= 0.95
    const { a, b, rest, pull } = links
    for (let pass = 0; pass < 9; pass++) {
      for (let c = 0; c < a.length; c++) {
        const i = a[c] * 3, j = b[c] * 3
        const dx = pos[j] - pos[i], dy = pos[j + 1] - pos[i + 1], dz = pos[j + 2] - pos[i + 2]
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
        const strength = pull[c] < 0 ? look.stiff : pull[c]
        const wa = a[c] < NX ? 0 : 1, wb = b[c] < NX ? 0 : 1
        if (!(wa + wb)) continue
        const e = ((d - rest[c]) / d) * strength / (wa + wb)
        pos[i] += dx * e * wa; pos[i + 1] += dy * e * wa; pos[i + 2] += dz * e * wa
        pos[j] -= dx * e * wb; pos[j + 1] -= dy * e * wb; pos[j + 2] -= dz * e * wb
      }
    }
    for (let k = NX; k < COUNT; k++) { // between the wall and the room
      const o = k * 3 + 2
      if (pos[o] < -0.04) pos[o] = -0.04
      else if (pos[o] > 0.34) pos[o] = 0.34
    }
  }

  function faces() {
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i
        const l = (i ? k - 1 : k) * 3, r = (i < NX - 1 ? k + 1 : k) * 3
        const t = (j ? k - NX : k) * 3, b = (j < NY - 1 ? k + NX : k) * 3
        const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2]
        const bx = pos[t] - pos[b], by = pos[t + 1] - pos[b + 1], bz = pos[t + 2] - pos[b + 2]
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx
        const d = Math.sqrt(x * x + y * y + z * z) || 1
        normal[k * 3] = x / d; normal[k * 3 + 1] = y / d; normal[k * 3 + 2] = z / d
      }
    }
  }

  // ---- Drawing ----------------------------------------------------------------------------------
  let n = 0
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const k = j * NX + i
    index.set([k, k + NX, k + 1, k + 1, k + NX, k + NX + 1], n)
    n += 6
  }
  const mesh = gl.createVertexArray()
  const empty = gl.createVertexArray()
  gl.bindVertexArray(mesh)
  const attribute = (slot, size) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.enableVertexAttribArray(slot)
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0)
    return buffer
  }
  const posBuffer = attribute(0, 3), normalBuffer = attribute(1, 3), uvBuffer = attribute(2, 2)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW)
  gl.bindVertexArray(null)

  const SOFT = 192
  const layers = [0, 1].map(() => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SOFT, SOFT, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
    const buffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    return { texture, buffer }
  })

  const FRONT = [1, 1, 0, 0]
  const BACK = [1.02, 0.86, 0.045, 0]
  const drawMesh = () => gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0)

  function draw() {
    faces()
    const { width: w, height: h } = canvas
    const s = devicePixelRatioUsed
    const frame = [(spot.x * s / w) * 2 - 1, 1 - (spot.y * s / h) * 2, (spot.length * s / w) * 2, (spot.length * s / h) * 2]
    gl.bindVertexArray(mesh)
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, normal, gl.DYNAMIC_DRAW)

    // Soft shadow on the wall: the outline, blurred small, then laid down first.
    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
    gl.viewport(0, 0, SOFT, SOFT)
    gl.bindFramebuffer(gl.FRAMEBUFFER, layers[0].buffer)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    flat.use()
    gl.uniform4fv(flat.at('frame'), frame)
    gl.uniform4f(flat.at('fall'), 1, 1, 0.05, -0.045)
    drawMesh()
    blur.use()
    gl.bindVertexArray(empty)
    gl.uniform4f(blur.at('ink'), 0, 0, 0, 0)
    for (const [from, to, x, y] of [[0, 1, 1.1 * h / w, 0], [1, 0, 0, 1.1]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, layers[to].buffer)
      gl.bindTexture(gl.TEXTURE_2D, layers[from].texture)
      gl.uniform2f(blur.at('step_'), x / SOFT, y / SOFT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindTexture(gl.TEXTURE_2D, layers[0].texture)
    gl.uniform4f(blur.at('ink'), 0.06, 0.05, 0.05, 0.2 + 0.2 * look.opacity)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    cloth.use()
    gl.bindVertexArray(mesh)
    gl.uniform4fv(cloth.at('frame'), frame)
    gl.uniform3fv(cloth.at('tint'), tint)
    gl.uniform4f(cloth.at('look'), look.opacity, look.crinkle, look.weave, look.sheen)
    gl.uniform2f(cloth.at('shine'), look.gloss, 0)
    gl.uniform1f(cloth.at('px'), 2 / (spot.length * s / 400))
    const solid = look.opacity > 0.9 // sheer cloth shows its own layers, solid cloth hides them
    for (const [fall, behind] of [[BACK, 1], [FRONT, 0]]) {
      if (solid) { gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT) }
      gl.uniform4fv(cloth.at('fall'), fall)
      gl.uniform1f(cloth.at('behind'), behind)
      drawMesh()
    }
    gl.bindVertexArray(null)
  }

  // ---- Life cycle -------------------------------------------------------------------------------
  let devicePixelRatioUsed = 1
  let frame = 0
  let visible = true
  let last = 0
  let debt = 0

  function tick(time) {
    frame = 0
    debt = Math.min(debt + (last ? time - last : 16.7), 50)
    last = time
    while (debt >= 16.6) { move(); debt -= 16.67 }
    for (const key of Object.keys(goal)) look[key] += (goal[key] - look[key]) * 0.07
    tint = tint.map((c, i) => c + (tintGoal[i] - c) * 0.09)
    draw()
    run()
  }
  function run() { if (visible && !frame && !reduced && spot) frame = requestAnimationFrame(tick) }
  function still() { // reduced motion: one settled picture
    look = { ...goal }
    tint = tintGoal
    if (spot) draw()
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    devicePixelRatioUsed = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * devicePixelRatioUsed)
    canvas.height = Math.round(h * devicePixelRatioUsed)
    const before = spot && spot.width / spot.length
    spot = place(w, h)
    const ratio = spot.width / spot.length
    if (!before || Math.abs(before - ratio) > 0.01) {
      build(ratio)
      for (let i = 0; i < 90; i++) move()
      if (!reduced) gust = 0.00022
    }
    if (reduced) still()
    else { draw(); run() }
  }

  const host = canvas.parentElement
  let previous = null
  function brush(event) {
    const box = canvas.getBoundingClientRect()
    const x = (event.clientX - box.left - spot.x) / spot.length
    const y = -(event.clientY - box.top - spot.y) / spot.length
    if (previous && event.timeStamp - previous.t < 120) {
      const hold = (v) => Math.max(-0.12, Math.min(0.12, v))
      pointer.vx = hold(x - previous.x); pointer.vy = hold(y - previous.y); pointer.on = 1
    }
    pointer.x = x; pointer.y = y
    previous = { x, y, t: event.timeStamp }
  }
  if (!reduced) host.addEventListener('pointermove', brush)
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; run() })
  sight.observe(canvas)

  return {
    set(next) {
      if (next.fabric && FABRICS[next.fabric] !== goal) { goal = FABRICS[next.fabric]; gust = 0.0002 }
      if (next.color) tintGoal = rgb(next.color)
      if (reduced) still()
    },
    destroy() {
      cancelAnimationFrame(frame)
      visible = false
      size.disconnect()
      sight.disconnect()
      host.removeEventListener('pointermove', brush)
      // The canvas may be reused straight away (React re-runs effects), so its context is kept.
    },
  }
}

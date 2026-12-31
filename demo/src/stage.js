// The live 3D stage: silk drawn through a jewelled ring, and the jewellery. Everything is built here
// from geometry; there are no model files to download.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { settings } from '../../src/content/settings.js'

const TAU = Math.PI * 2

// How each cloth behaves. pleat: depth of the folds, crinkle: crushed texture, weave: visible threads,
// glow: light passing through, rough: how softly it takes the light.
const FABRICS = {
  'chiffon': { pleat: 0.95, crinkle: 0, weave: 0.45, glow: 0.2, rough: 0.78 },
  'crushed': { pleat: 0.85, crinkle: 1, weave: 0.2, glow: 0.04, rough: 0.76 },
  'malaysian-cotton': { pleat: 0.7, crinkle: 0, weave: 1, glow: 0.04, rough: 0.96 },
  'malaysian-satin': { pleat: 1.15, crinkle: 0, weave: 0, glow: 0.04, rough: 0.5 },
  'malaysian-chiffon': { pleat: 1.1, crinkle: 0, weave: 0.35, glow: 0.12, rough: 0.7 },
}
// Ring colour, stones, shine and light, from the admin. Set when a stage opens, read as its models are built.
let look = settings.look
const shine = (value) => value * (0.35 + 0.65 * (look.shine / 100))
/* ---------- Materials ---------- */
/** Keeps a single glint from flaring across the picture. */
function calm(material, most) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = min(outgoingLight, vec3(${most.toFixed(1)}));\n#include <opaque_fragment>`)
  }
  material.customProgramCacheKey = () => `calm${most}`
  return material
}
const gold = (rough = 0.16) => {
  const m = calm(new THREE.MeshStandardMaterial({ color: look.ring, metalness: 1, roughness: Math.max(0.08, rough + 0.16 - (look.shine - 100) * 0.0012), envMapIntensity: shine(0.95) }), 1.6)
  m.userData.metal = true // takes the chosen finish
  return m
}
const gem = () => calm(new THREE.MeshStandardMaterial({ color: look.stones, metalness: 1, roughness: 0.14, flatShading: true, envMapIntensity: shine(0.95), emissive: '#93a0ae', emissiveIntensity: 0.42 }), 1.8)
const emerald = () => new THREE.MeshPhysicalMaterial({ color: '#0a7f58', metalness: 0.45, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.15, flatShading: true, envMapIntensity: 1.1, emissive: '#04543a', emissiveIntensity: 0.55 })
const pearl = (color = '#e6d3c5') => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color('#ffd9d9'), iridescence: 0.35, iridescenceIOR: 1.5, envMapIntensity: 0.42 })

/* ---------- Shapes ---------- */
function surface(fn, nu, nv, closedV = true) {
  const pos = []
  const index = []
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn((i / nu) * TAU, closedV ? (j / nv) * TAU : j / nv))
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j
    index.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
/** A hoop lying flat; `twist` turns it into gold rope. */
const hoop = (R, r, { twist = 0, strands = 3, depth = 0.24, tall = 1 } = {}) => surface((a, b) => {
  const k = twist ? r * (1 - depth + depth * Math.abs(Math.cos((b * strands + a * twist) / 2)) * 1.6) : r
  const s = R + Math.cos(b) * k
  return [Math.cos(a) * s, Math.sin(b) * k * tall, Math.sin(a) * s]
}, twist ? 420 : 200, twist ? 30 : 28)

function instances(geometry, material, spots) {
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length)
  const o = new THREE.Object3D()
  spots.forEach(({ p, r = [0, 0, 0], s = 1 }, i) => {
    o.position.set(...p)
    o.rotation.set(...r)
    if (Array.isArray(s)) o.scale.set(...s)
    else o.scale.setScalar(s)
    o.updateMatrix()
    mesh.setMatrixAt(i, o.matrix)
  })
  return mesh
}
const around = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU, i))
const stone = () => new THREE.IcosahedronGeometry(1, 0)

function group(...parts) {
  const g = new THREE.Group()
  g.add(...parts)
  return g
}

/** The ring the silk runs through: a polished band, rope borders and two rows of stones. */
function jewelRing(R = 0.3) {
  const band = new THREE.Mesh(hoop(R, 0.05, { tall: 2.1 }), gold(0.12))
  const ropes = [-0.118, 0.118].map((y) => {
    const m = new THREE.Mesh(hoop(R + 0.012, 0.026, { twist: 46, strands: 2 }), gold(0.2))
    m.position.y = y
    return m
  })
  const stones = instances(stone(), gem(), [-0.036, 0.036].flatMap((y, row) => around(44, (a) => {
    const t = a + row * (TAU / 88)
    return { p: [Math.cos(t) * (R + 0.047), y, Math.sin(t) * (R + 0.047)], r: [t * 3, t * 5, t], s: 0.024 }
  })))
  return group(band, ...ropes, stones)
}

function silk(detail) {
  const uniforms = { uRing: { value: 1.2 }, uPleat: { value: 1 }, uAbove: { value: new THREE.Color() }, uBelow: { value: new THREE.Color() }, uFrom: { value: new THREE.Color() }, uDye: { value: 99 }, uFeelA: { value: new THREE.Vector4() }, uFeelB: { value: new THREE.Vector4() } }
  const material = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.45, sheen: 0.12, sheenRoughness: 0.7, specularIntensity: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.4 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uRing, uPleat; varying float vFold; varying float vNear; varying vec2 vCloth;
        // q.x runs round the bundle, q.y along its length. Every wave count is whole, so it closes.
        vec4 drape(vec2 q) {
          float d = q.y - uRing, a = abs(d);
          a = a * a / (a + 0.22); // the throat stays slim for the depth of the ring, so no fold cuts through it
          float open = 1.0 - exp(-a * 1.15);
          float slip = q.y - uRing * 0.45;
          float w = q.x + 0.16 * sin(q.x * 2.0 + slip * 0.6) + 0.09 * sin(q.x * 3.0 - slip * 0.9 + 1.0);
          float tight = 0.62 * sin(w * 13.0 + slip * 0.4) + 0.38 * sin(w * 21.0 - slip * 0.7);
          float loose = 0.40 * sin(w * 7.0 + 0.7 * sin(slip * 0.8)) + 0.33 * sin(w * 12.0 - slip * 0.5 + 0.8) + 0.20 * sin(w * 21.0 + 0.9 * sin(slip * 1.1)) + 0.11 * sin(w * 34.0 - slip * 0.6);
          float f = mix(tight, loose, smoothstep(0.05, 0.8, open));
          float R = 0.185 + (d < 0.0 ? 0.62 : 0.42) * open + (d < 0.0 ? 0.10 : 0.04) * a;
          R *= 1.0 + mix(0.2, 0.36, open) * uPleat * f;
          float x = R * cos(q.x), z = R * sin(q.x) * 0.86;
          x += 0.16 * sin(q.y * 0.7 + 0.4) * open;
          return vec4(x, q.y + 0.05 * f * open, z, f);
        }`)
      .replace('#include <beginnormal_vertex>', `
        vec4 here = drape(position.xy);
        vec3 du = drape(position.xy + vec2(0.0035, 0.0)).xyz - here.xyz;
        vec3 dv = drape(position.xy + vec2(0.0, 0.004)).xyz - here.xyz;
        vec3 objectNormal = normalize(cross(du, dv));
        vFold = here.w; vNear = abs(position.y - uRing); vCloth = position.xy;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = here.xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uRing, uDye; uniform vec3 uAbove, uBelow, uFrom; uniform vec4 uFeelA, uFeelB; // x crinkle, y weave, z glow, w roughness
        varying float vFold; varying float vNear; varying vec2 vCloth;
        float hash1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash1(i), hash1(i + vec2(1, 0)), f.x), mix(hash1(i + vec2(0, 1)), hash1(i + vec2(1, 1)), f.x), f.y); }
        float crease(vec2 p) { return 1.0 - abs(grain(p) * 2.0 - 1.0); }
        float crush(vec2 q) { q += grain(q * vec2(5.0, 2.0)) * 0.14; return crease(q * vec2(17.0, 2.2)) * 0.6 + crease(q * vec2(34.0, 5.0)) * 0.3 + crease(q * vec2(11.0, 6.0) + 7.0) * 0.3; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float side = step(uRing, vCloth.y); vec4 feel = mix(uFeelB, uFeelA, side); diffuseColor.rgb *= mix(mix(uBelow, uAbove, side), uFrom, smoothstep(uDye - 0.7, uDye, vNear + 0.12 * vFold));
        float valley = smoothstep(-0.9, 0.5, vFold);
        float shade = mix(0.3, 1.0, valley) * mix(0.35, 1.0, smoothstep(0.08, 0.55, vNear));
        vec2 thread = vCloth * vec2(150.0, 150.0);
        float cross_ = sin(thread.x * 1.6) * sin(thread.y * 1.6) * clamp(1.0 - fwidth(thread.x) * 0.9, 0.0, 1.0);
        diffuseColor.rgb *= shade * (1.0 + feel.y * 0.16 * cross_);
        float most = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
        diffuseColor.rgb = mix(diffuseColor.rgb, most * pow(diffuseColor.rgb / max(most, 0.001), vec3(1.7)), 0.75 * (1.0 - valley) + 0.15);`)
      .replace('#include <normal_fragment_maps>', `
        if (feel.x > 0.01) {
          vec2 q = vec2(vCloth.x, vCloth.y - uRing * 0.45); float h = crush(q);
          float hx = crush(q + dFdx(vCloth)) - h, hy = crush(q + dFdy(vCloth)) - h;
          vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          vec3 g = sign(det) * (hx * r1 + hy * r2);
          normal = normalize(abs(det) * normal + g * feel.x * 0.03);
        }`)
      .replace('#include <emissivemap_fragment>', `
        float thin = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 1.6);
        totalEmissiveRadiance += diffuse * feel.z * (0.18 + 0.75 * thin) * shade;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = feel.w;')
      .replace('#include <opaque_fragment>', `outgoingLight *= mix(0.3, 1.0, valley);
        #include <opaque_fragment>`)
  }
  const geometry = new THREE.PlaneGeometry(TAU, 9.8, detail ? 460 : 340, detail ? 170 : 130)
  const cloth = new THREE.Mesh(geometry, material)
  cloth.frustumCulled = false
  const ring = jewelRing(0.318)
  const g = group(cloth, ring)
  g.userData = { uniforms, material, ring }
  return g
}

function bangles() {
  const rope = new THREE.Mesh(hoop(1.18, 0.075, { twist: 34, strands: 3 }), gold(0.18))
  const plain = new THREE.Mesh(hoop(1.16, 0.052, { tall: 1.7 }), gold(0.09))
  const thin = new THREE.Mesh(hoop(1.2, 0.03), gold(0.1))
  const set = new THREE.Mesh(hoop(1.15, 0.04, { tall: 2 }), gold(0.12))
  const stones = instances(stone(), gem(), around(92, (a) => ({ p: [Math.cos(a) * 1.196, 0, Math.sin(a) * 1.196], r: [a * 4, a * 7, a], s: 0.038 })))
  const jewelled = group(set, stones)
  const g = group(rope, plain, thin, jewelled)
  ;[[rope, -0.52, 0.10, 0.06], [plain, -0.2, -0.06, -0.09], [jewelled, 0.12, 0.07, -0.05], [thin, 0.42, -0.1, 0.12]].forEach(([m, y, x, z]) => { m.position.y = y; m.rotation.set(x, 0, z) })
  g.rotation.set(0.5, 0, 0.32)
  return group(g)
}

function kids() {
  const colours = [pearl(), pearl('#f0b9b4'), pearl(), gold(0.12), pearl(), pearl('#a9cfc0')]
  const make = (n, start) => {
    const spots = around(n, (a, i) => ({ i, p: [Math.cos(a), 0.06 * Math.sin(a * 3), Math.sin(a)], s: i % 2 ? 0.086 : 0.108 }))
    return group(...colours.map((m, c) => instances(new THREE.SphereGeometry(1, 28, 20), m, spots.filter(({ i }) => (i + start) % 6 === c))))
  }
  const one = make(30, 0)
  const two = make(30, 3)
  const heart = new THREE.Shape().moveTo(0, -0.22).bezierCurveTo(-0.36, 0.05, -0.2, 0.3, 0, 0.13).bezierCurveTo(0.2, 0.3, 0.36, 0.05, 0, -0.22)
  const charm = new THREE.Mesh(new THREE.ExtrudeGeometry(heart, { depth: 0.05, bevelSize: 0.035, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 24 }), gold(0.12))
  charm.position.set(0, -0.3, 1.02)
  one.add(charm, Object.assign(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 12, 30), gold())).translateY(-0.12).translateZ(1.05))
  one.rotation.set(0.55, 0, 0.3)
  two.rotation.set(0.85, 0.4, -0.5)
  two.position.set(0.32, -0.5, -0.2)
  one.position.y = 0.35
  return group(one, two)
}

function necklace() {
  const path = (a, w, drop) => {
    const front = (1 + Math.sin(a)) / 2
    return new THREE.Vector3(Math.cos(a) * w * (1 - 0.16 * front), 1.35 - drop * front ** 1.7, Math.sin(a) * w * 0.72)
  }
  const chain = (w, drop, n, r) => {
    const o = new THREE.Object3D()
    const link = new THREE.TorusGeometry(1, 0.3, 10, 22)
    const spots = around(n, (a, i) => {
      const p = path(a, w, drop)
      o.position.copy(p)
      o.lookAt(path(a + 0.01, w, drop))
      o.rotateY(Math.PI / 2)
      o.rotateX(i % 2 ? 0.75 : -0.75)
      return { p: p.toArray(), r: [o.rotation.x, o.rotation.y, o.rotation.z], s: [r * 1.5, r, r] }
    })
    return instances(link, gold(0.14), spots)
  }
  const front = path(Math.PI / 2, 1.2, 2.5)
  const drop = new THREE.Mesh(surface((a, v) => {
    const t = v * Math.PI
    const r = 0.25 * Math.sin(t) * (1 - 0.42 * Math.cos(t))
    return [Math.cos(a) * r, 0.36 * Math.cos(t), Math.sin(a) * r]
  }, 60, 44, false), pearl())
  drop.position.set(front.x, front.y - 0.92, front.z)
  const halo = group(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 18, 80), gold(0.1)), new THREE.Mesh(new THREE.OctahedronGeometry(0.155, 1), emerald()),
    instances(stone(), gem(), around(20, (a) => ({ p: [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03], r: [a * 3, a * 5, 0], s: 0.031 }))))
  halo.position.set(front.x, front.y - 0.24, front.z)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 28, 14, 0, TAU, 0, 1.5), gold(0.12))
  cap.position.set(front.x, front.y - 0.62, front.z)
  const pearls = instances(new THREE.SphereGeometry(1, 28, 20), pearl(), around(58, (a) => ({ p: path(a, 0.98, 1.55).toArray(), s: 0.052 + 0.03 * ((1 + Math.sin(a)) / 2) })))
  const g = group(chain(1.2, 2.5, 190, 0.034), pearls, halo, cap, drop)
  g.position.y = 0.45
  return group(g)
}

function pins() {
  const pin = (x, lean, len, head) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.006, len, 18), gold(0.1))
    shaft.position.y = -len / 2
    const collar = new THREE.Mesh(hoop(0.05, 0.022, { twist: 14, strands: 2 }), gold(0.16))
    const g = group(shaft, collar, head)
    g.position.set(x, 1.15 - Math.abs(x) * 0.35, -Math.abs(x) * 0.4)
    g.rotation.z = lean
    return g
  }
  const big = new THREE.Mesh(new THREE.SphereGeometry(0.27, 48, 32), pearl())
  big.position.y = 0.27
  const ball = group(new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), gold(0.12)), instances(stone(), gem(), Array.from({ length: 110 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 110
    const a = i * 2.39996
    const r = Math.sqrt(1 - y * y)
    return { p: [Math.cos(a) * r * 0.18, y * 0.18, Math.sin(a) * r * 0.18], r: [a, a * 2, 0], s: 0.031 }
  })))
  ball.position.y = 0.2
  const petals = group(...around(6, (a) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 18), gold(0.13))
    m.scale.set(0.62, 1.25, 0.34)
    m.position.set(Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0)
    m.rotation.z = -a
    return m
  }), Object.assign(new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 18), pearl())).translateZ(0.06))
  petals.position.y = 0.27
  return group(pin(-0.78, 0.2, 3.1, petals), pin(0, 0, 3.5, big), pin(0.78, -0.2, 3.1, ball))
}

/** A scallop-shell clutch: lacquered flutes, a jewelled rim, a pearl clasp and a chain. */
function clutch() {
  const wide = 1.28 // half the fan, in radians
  const flutes = 11
  const rim = (f, r = 1.62) => {
    const a = f * wide
    const out = r * (1 - 0.1 * f * f) * (1 + 0.022 * Math.abs(Math.cos((f * flutes * Math.PI) / 2)))
    return [Math.sin(a) * out, Math.cos(a) * out - 0.62]
  }
  const half = (side) => {
    const nu = 330
    const nv = 60
    const pos = []
    const index = []
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const f = (i / nu) * 2 - 1
      const s = 0.05 + (j / nv) * 0.95
      const [x, y] = rim(f, 1.62 * s)
      const dome = 0.36 * Math.sqrt(Math.max(0, 1 - s ** 3)) * Math.sqrt(Math.max(0, 1 - f ** 4)) * Math.min(1, s * 2.4)
      const ridge = Math.abs(Math.cos((f * flutes * Math.PI) / 2)) ** 0.7
      pos.push(x, y, side * (0.03 + dome * (0.72 + 0.28 * ridge) + 0.05 * s * ridge * (1 - s * 0.6)))
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j
      const b = a + nv + 1
      index.push(...(side > 0 ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1]))
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    const lacquer = new THREE.MeshPhysicalMaterial({ color: '#0a5a44', roughness: 0.55, metalness: 0.1, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.9, side: THREE.DoubleSide })
    return new THREE.Mesh(g, lacquer)
  }
  const curve = (points, closed = false) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed)
  const steps = Array.from({ length: 111 }, (_, i) => (i / 110) * 2 - 1)
  const edge = curve(steps.map((f) => [...rim(f, 1.65), 0]))
  const frame = new THREE.Mesh(new THREE.TubeGeometry(edge, 330, 0.052, 18), gold(0.12))
  const seams = Array.from({ length: flutes - 1 }, (_, i) => ((i + 1) / flutes) * 2 - 1).map((f) => new THREE.Mesh(new THREE.TubeGeometry(curve([0.12, 0.3, 0.5, 0.7, 0.88, 1].map((s) => {
    const dome = 0.36 * Math.sqrt(Math.max(0, 1 - s ** 3)) * Math.sqrt(1 - f ** 4) * Math.min(1, s * 2.4)
    return [...rim(f, 1.62 * s), 0.035 + dome * 0.72 + 0.012]
  })), 40, 0.013, 8), gold(0.14)))
  const stones = instances(stone(), gem(), Array.from({ length: 84 }, (_, i) => {
    const f = ((i + 0.5) / 84) * 2 - 1
    return { p: [...rim(f, 1.65), 0.056], r: [i, i * 2, i * 3], s: 0.031 }
  }))
  const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.15, 40, 26), gold(0.13))
  hinge.position.y = -0.6
  hinge.scale.set(1.25, 0.8, 1)
  const top = rim(0, 1.65)[1]
  const collar = new THREE.Mesh(hoop(0.1, 0.03, { twist: 16, strands: 2 }), gold(0.16))
  collar.position.y = top + 0.06
  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.135, 40, 28), pearl())
  clasp.position.y = top + 0.18
  const [ex, ey] = rim(0.8, 1.65)
  const strap = curve(Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40) * Math.PI
    return [Math.cos(t) * ex * (1 - 0.32 * Math.sin(t)), ey + Math.sin(t) * 2.05, -0.12 * Math.sin(t)]
  }))
  const o = new THREE.Object3D()
  const chain = instances(new THREE.TorusGeometry(1, 0.3, 10, 20), gold(0.14), Array.from({ length: 96 }, (_, i) => {
    const t = i / 95
    o.position.copy(strap.getPointAt(t))
    o.lookAt(o.position.clone().add(strap.getTangentAt(t)))
    o.rotateY(Math.PI / 2)
    o.rotateX(i % 2 ? 0.8 : -0.8)
    return { p: o.position.toArray(), r: [o.rotation.x, o.rotation.y, o.rotation.z], s: [0.058, 0.037, 0.037] }
  }))
  return group(half(1), half(-1), frame, ...seams, stones, hinge, collar, clasp, chain)
}

const FACED = new Set(['necklace', 'pins', 'clutch', 'kids'])
const MODELS = { bangles, kids, necklace, pins, clutch }

/* ---------- Light ---------- */
function studio(renderer) {
  const room = new THREE.Scene()
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#04130f', side: THREE.BackSide })))
  const panel = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  panel('#fff3e2', 13, 5, 11, -9, 4, 6)
  panel('#ffe7c8', 9, 1.6, 13, 9, 1, 4)
  panel('#ffffff', 11, 9, 2.4, 0, 11, 2)
  panel('#ffd9a8', 5, 14, 1.4, 0, -9, 5)
  panel('#d8c4a8', 0.7, 8, 8, 6, 2, -11)
  panel('#fff3e2', 6, 1, 9, 2.6, 2, 12)
  panel('#ffe2b8', 0.75, 16, 12, -2, -3, 15)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const texture = pmrem.fromScene(room, 0.012).texture
  pmrem.dispose()
  return texture
}

const backdrop = () => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { at: { value: new THREE.Vector2(0.7, 0.52) }, aspect: { value: 1.6 }, far: { value: new THREE.Color('#031410') }, near: { value: new THREE.Color('#0d4a3a') } },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `varying vec2 v; uniform vec2 at; uniform float aspect; uniform vec3 far, near;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() { float d = length((v - at) * vec2(aspect, 1.0)); float g = exp(-d * d * 3.2);
        vec3 c = mix(far, near, g) * mix(0.72, 1.0, smoothstep(0.0, 0.6, v.y)); gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - 0.5) * 0.006, 1.0); }`,
  }))
  m.renderOrder = -10
  m.frustumCulled = false
  return m
}

/* ---------- The stage ---------- */
/**
 * poses(progress, narrow) returns { room, name: { x, y, s, turn } } for every model on stage. Silk also takes
 * the cloth `above` and `below` the ring (with aboveColor and belowColor), a colour being replaced (fromColor, with `dye` for how far the new one has spread), where the `ring` rests, and how `free` the pointer is to move it.
 * Returns null when WebGL is missing, so the page can show a still picture instead.
 */
export function openStage(canvas, { models, poses, root = canvas.parentElement, look: chosen = settings.look, shot = 0 }) {
  look = chosen
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  } catch { return null }
  const still = Boolean(shot) || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.92 * (look.light / 100)

  const scene = new THREE.Scene()
  scene.environment = studio(renderer)
  const camera = new THREE.PerspectiveCamera(28, 1.6, 0.1, 60)
  camera.position.z = 9
  const wall = backdrop()
  scene.add(wall)
  const key = new THREE.DirectionalLight('#fff0dc', 1.7)
  key.position.set(-4, 4, 5)
  const rim = new THREE.DirectionalLight('#bcd0ff', 0.8)
  rim.position.set(5, 2, -4)
  const hand = new THREE.PointLight('#ffe2b8', 2.4, 9, 1.8) // follows the pointer
  hand.position.set(0, 0, 3)
  scene.add(key, rim, hand)

  const cast = {}
  const metals = {}
  for (const name of models) {
    const g = name === 'silk' ? silk(!small) : MODELS[name]()
    cast[name] = g
    metals[name] = new Set()
    g.traverse((o) => o.material?.userData.metal && metals[name].add(o.material))
    scene.add(g)
  }

  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(new OutputPass())

  const turning = !still && look.turning

  let width = 1
  let height = 1
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6)
  const size = () => {
    width = shot || canvas.clientWidth || 1
    height = shot || canvas.clientHeight || 1
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    composer.setPixelRatio(ratio)
    composer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    wall.material.uniforms.aspect.value = camera.aspect
    wake()
  }

  const pointer = { x: 0.2, y: 0.1, seen: false }
  const at = { x: 0.2, y: 0.1, lead: 0, turn: 0, swing: 0, spin: 0, progress: 0 }
  let progress = 0
  let grab = null
  let frame = 0
  let visible = false
  let before = 0
  let born = 0
  let slow = 0
  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
  const want = new THREE.Color()

  function draw(now) {
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016)
    // Lower the resolution a little on machines that cannot keep up.
    if (before && now - before > 27 && now - before < 200) slow++
    else slow = Math.max(0, slow - 0.5)
    before = now
    born ||= now
    if (slow > 24 && ratio > 0.8) { slow = 0; ratio *= 0.8; size() }
    const age = (now - born) / 1000
    at.x = ease(at.x, pointer.x, 5, dt)
    at.y = ease(at.y, pointer.y, 5, dt)
    at.progress = still ? progress : ease(at.progress, progress, 6, dt)
    at.spin *= Math.exp(-2.2 * dt)
    at.turn += at.spin * dt + (turning ? 0.12 * dt : 0)

    if (!grab) at.swing = ease(at.swing + at.spin * dt, Math.round(at.swing / TAU) * TAU, 0.9, dt)

    const narrow = camera.aspect < 0.9
    const all = poses(at.progress, narrow)
    for (const [name, g] of Object.entries(cast)) {
      const p = all[name]
      g.visible = Boolean(p) && Math.abs(p.y) < 6.5
      if (!g.visible) continue
      g.position.set(p.x, p.y, p.z ?? 0)
      g.scale.setScalar(p.s)
      // Pieces with a face sway towards the visitor and swing back after being turned.
      g.rotation.y = (p.turn ?? 0) + at.x * 0.25 + (FACED.has(name) ? at.swing + (turning ? Math.sin(now / 2300) * 0.42 : 0) : at.turn)
      g.rotation.x = p.tilt ?? 0
      if (p.metal) for (const m of metals[name]) m.color.lerp(want.set(p.metal), still ? 1 : 1 - Math.exp(-5 * dt))
      if (name !== 'silk') continue
      const { uniforms: u, ring } = g.userData
      const { above, below } = p
      u.uAbove.value.set(p.aboveColor)
      u.uBelow.value.set(p.belowColor)
      // A newly chosen colour spreads out of the ring; `dye` is how far it has come.
      u.uFrom.value.set(p.fromColor ?? '#ffffff')
      u.uDye.value = p.dye ?? 99
      for (const [v, name_] of [[u.uFeelA.value, above], [u.uFeelB.value, below]]) {
        const f = FABRICS[name_] ?? FABRICS.chiffon
        v.set(f.crinkle, f.weave, f.glow, f.rough)
      }
      const mix = THREE.MathUtils.clamp(0.5 - (p.ring ?? 0) / 4, 0, 1)
      u.uPleat.value = THREE.MathUtils.lerp((FABRICS[below] ?? FABRICS.chiffon).pleat, (FABRICS[above] ?? FABRICS.chiffon).pleat, mix)
      // At rest the ring runs to the height of the pointer. While scrolling, the page moves it.
      const free = p.free ?? 1
      const sway = still ? 0 : Math.sin(now / 2400) * 0.1
      const lead = pointer.seen ? THREE.MathUtils.clamp((at.y * 2.24 - p.y) / p.s - (p.ring ?? 0), -1.15, 1.15) : sway
      at.lead = still ? 0 : ease(at.lead, lead * free, 5, dt)
      const opening = still ? 0 : 2.9 * Math.exp(-age * 1.5) * (at.progress < 0.2 ? 1 : 0)
      const y = (p.ring ?? 0) + at.lead + opening
      u.uRing.value = y
      ring.position.set(0, y, 0)
      ring.rotation.set(0.05 + Math.sin(now / 1900) * 0.03, -g.rotation.y * 0.4, 0.09 + (lead * free - at.lead) * 0.1)
    }
    const halfH = 2.24
    hand.position.set(at.x * halfH * camera.aspect, at.y * halfH, 2.6)
    const w = wall.material.uniforms
    w.at.value.set(0.5, narrow ? 0.66 : 0.55)
    const [edge, light] = all.room
    const k = still ? 1 : 1 - Math.exp(-3.2 * dt)
    w.far.value.lerp(want.set(edge), k)
    w.near.value.lerp(want.set(light), k)
    composer.render(dt)
    frame = visible && !still ? requestAnimationFrame(draw) : 0
  }
  function wake() { if (visible && !frame) { before = 0; frame = requestAnimationFrame(draw) } }

  const dispose = () => {
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() })
    scene.environment.dispose()
    composer.dispose()
    target.dispose()
    renderer.dispose()
  }
  if (shot) { // one picture, nothing to follow
    ratio = 1
    size()
    draw(performance.now())
    return { close() { dispose(); renderer.forceContextLoss() } }
  }

  const down = (e) => { grab = { x: e.clientX, id: e.pointerId } }
  const up = () => { grab = null }
  const move = (e) => {
    const box = canvas.getBoundingClientRect()
    if (e.pointerType === 'mouse' || grab) {
      pointer.x = ((e.clientX - box.left) / box.width) * 2 - 1
      pointer.y = 1 - ((e.clientY - box.top) / box.height) * 2
      pointer.seen = true
    }
    if (grab?.id === e.pointerId) {
      const by = e.clientX - grab.x
      grab.x = e.clientX
      at.turn += by * 0.006
      at.swing += by * 0.006
      at.spin = by * 0.22
    }
    wake()
  }
  const gone = () => { pointer.seen = false; grab = null }
  root.addEventListener('pointerdown', down)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  window.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', gone)
  const sizes = new ResizeObserver(size)
  sizes.observe(canvas)
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() })
  seen.observe(canvas)

  return {
    progress(value) { progress = value; wake() },
    close() {
      visible = false
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen.disconnect()
      root.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', gone)
      dispose()
    },
  }
}

/** A square picture of one model, as an address for an <img>. Null where 3D is not available. */
export async function portrait(model, spec, chosen) {
  const canvas = document.createElement('canvas')
  const stage = openStage(canvas, { models: [model], poses: () => spec, root: canvas, look: chosen, shot: 900 })
  if (!stage) return null
  const file = await new Promise((done) => { canvas.toBlob(done, 'image/webp', 0.9) })
  stage.close()
  return file && URL.createObjectURL(file)
}

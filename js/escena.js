// Escena 3D de toda la web: la isla, los bloques que cambian de figura y la camara
import * as THREE from './three.js?v=ca824ee6';

const MAX = 4200;
let AC = '#ff4a24', AC2 = '#ff7a45'; // color de la web
const azar = (x, z, s = 0) => { const n = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const suave = (t) => t * t * (3 - 2 * t);
function ruido(x, z, s) {
  const x0 = Math.floor(x), z0 = Math.floor(z), u = suave(x - x0), v = suave(z - z0);
  const a = azar(x0, z0, s), b = azar(x0 + 1, z0, s), c = azar(x0, z0 + 1, s), d = azar(x0 + 1, z0 + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const K = (x, y, z) => (x + 64) * 65536 + (y + 128) * 256 + z + 64;
const elige = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];

const BIOMAS = {
  pradera: { suelo: ['#78c447', '#6fbb42', '#82cc4f'], sub: '#80583a', hoja: ['#4f9f3b', '#438c34', '#5bad45'], tronco: '#6d4729', agua: '#3f9ce8' },
  cerezo: { suelo: ['#8ac95c', '#93cf66', '#f0b9cf'], sub: '#7d563c', hoja: ['#f8bcd6', '#f3a3c6', '#ffd3e4'], tronco: '#4d2d2c', agua: '#58b4ee' },
  nevado: { suelo: ['#f3f8fd', '#e6eff8', '#fbfdff'], sub: '#8c9bb0', hoja: ['#2f6e54', '#295f49', '#f3f8fd'], tronco: '#5b3e2b', agua: '#bfe4fb' },
  desierto: { suelo: ['#ecd391', '#e5c983', '#f1dba0'], sub: '#cfa562', hoja: ['#5f9c46', '#56903f', '#69a84f'], tronco: '#5f9c46', agua: '#37a9d6' }
};

export const HORAS = {
  noche: { cielo: '#a7b2ea', tierra: '#5a4038', amb: 1.55, sol: '#cfd8ff', solI: 1.9, pos: [-9, 15, 7], contra: 'AC', contraI: 1.9, farol: 1, disco: ['#ff4a24', '#a81f0c'] },
  atardecer: { cielo: '#ffb48f', tierra: '#7a4a55', amb: 1.75, sol: '#ffb070', solI: 3.1, pos: [-15, 8, 7], contra: '#ff5f8a', contraI: 2.2, farol: .75, disco: ['#ffb03a', '#f0436a'] },
  dia: { cielo: '#d9ecff', tierra: '#7d6a4e', amb: 1.7, sol: '#fff4df', solI: 3.0, pos: [-8, 18, 10], contra: '#9fd4ff', contraI: 1.0, farol: .12, disco: ['#7cc8ff', '#2f7fe0'] }
};

// ---------------------------------------------------------------- generar
function generar(c) {
  const B = BIOMAS[c.bioma], R = 6.2 + c.tamano * 1.55, bloques = new Map(), agua = [], alt = new Map(), tapado = new Set();
  const pon = (x, y, z, top, side = top, emi = 0) => bloques.set(K(x, y, z), { x, y, z, top, side, emi });
  const ang = .62, lx = Math.cos(ang), lz = Math.sin(ang), charco = [lx * R * .62, lz * R * .62];
  const L = Math.ceil(R + 1);
  for (let x = -L; x <= L; x++) for (let z = -L; z <= L; z++) {
    const d = Math.hypot(x, z), borde = d + (ruido(x * .45 + 9, z * .45 + 4, 1) - .5) * 2.6;
    if (borde > R) continue;
    const fuera = Math.max(0, Math.min(1, (d - 4.6) / 3));
    let h = Math.round(fuera * (ruido(x * .2 + 3, z * .2 + 7, 2) * 2.1 - .35));
    const colina = Math.exp(-((x + R * .5) ** 2 + (z + R * .56) ** 2) / (R * 1.1));
    h = Math.max(0, h) + Math.round(colina * (1.5 + c.tamano * .85));
    const dc = Math.hypot(x - charco[0], z - charco[1]), t = x * lx + z * lz, lado = Math.abs(-x * lz + z * lx);
    const canal = lado < 1.1 && t > R * .6;
    const mojado = c.tamano > 1 && d > 5.4 && (dc < 1.5 + R * .06 || canal);
    if (mojado) h = 0;
    alt.set(x + ',' + z, h);
    const hondo = Math.max(1, Math.round((1 - (d / R) ** 1.7) * R * .72 + ruido(x * .5, z * .5, 5) * 2.4));
    for (let y = h; y > -1 - hondo; y--) {
      const r = azar(x + y * 3, z - y * 5, 6);
      if (y === h && !mojado) pon(x, y, z, elige(B.suelo, azar(x, z, 3)), B.sub);
      else if (y === 0 && mojado) { agua.push([x, z, canal && borde > R - 1.35]); tapado.add(x + ',' + z); if (c.bioma === 'nevado') pon(x, 0, z, '#cdeafc'); }
      else if (y > h - 3) pon(x, y, z, B.sub);
      else if (r > .955) pon(x, y, z, AC2, AC, 1.5);
      else pon(x, y, z, elige(['#6b6f7a', '#60646f', '#777b86'], r));
    }
  }
  const suelo = (x, z) => alt.get(x + ',' + z);
  // plaza y camino
  for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) {
    const d = Math.hypot(x, z); if (d > 4.5 || suelo(x, z) === undefined) continue;
    pon(x, 0, z, d > 3.6 ? '#7d7a80' : (x + z) % 2 ? '#c6c0b6' : '#b3ada4', '#8f8a86');
  }
  for (let z = 5; z <= L; z++) for (let x = -1; x <= 1; x++) { const h = suelo(x, z); if (h !== undefined && !tapado.has(x + ',' + z)) { pon(x, h, z, azar(x, z, 8) > .3 ? '#cfb482' : '#bfa273', B.sub); } }
  const libre = (x, z, r = 0) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (suelo(x + i, z + j) === undefined || tapado.has((x + i) + ',' + (z + j))) return false; return true; };
  // portal
  if (c.portal) for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) {
    const d = Math.hypot(x, y); if (d < 2.75 || d > 3.72) continue;
    const luz = (x === 0 || y === 0);
    pon(x, 4 + y, -3, luz ? AC2 : '#34303c', luz ? AC : elige(['#2b2833', '#322e3b'], azar(x, y, 4)), luz ? 1.8 : 0);
    if (4 + y <= 1) tapado.add(x + ',-3');
  }
  if (c.portal) for (let x = -2; x <= 2; x++) pon(x, 0, -3, '#34303c');
  // faroles
  const faroles = [];
  if (c.faroles) for (const [x, z] of [[-4, 2], [4, 2], [-4, -2], [4, -2]]) {
    pon(x, 1, z, '#2c2a33'); pon(x, 2, z, '#2c2a33'); pon(x, 3, z, '#ffd9a0', '#ffb45c', 2.4);
    faroles.push([x, 3, z]); tapado.add(x + ',' + z);
  }
  // puesto del mercado
  if (c.tamano >= 2) {
    const px = -7, pz = 2;
    if (libre(px, pz, 1)) {
      const h = Math.max(suelo(px, pz), suelo(px - 1, pz), suelo(px + 1, pz - 1));
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const g = suelo(px + i, pz + j); tapado.add((px + i) + ',' + (pz + j));
        for (let y = g + 1; y <= h; y++) pon(px + i, y, pz + j, '#9c7347');
        if (i && j) { pon(px + i, h + 1, pz + j, '#6d4729'); pon(px + i, h + 2, pz + j, '#6d4729'); }
        if (i === 1 && !j) pon(px + i, h + 1, pz + j, '#b98a55', '#9c7347');
        pon(px + i, h + 3, pz + j, j % 2 ? AC : '#f6f2ea');
      }
    }
  }
  // arboles: siempre en el mismo orden, asi al pedir uno mas los otros no se mueven
  const cand = [];
  alt.forEach((h, q) => { const [x, z] = q.split(',').map(Number), d = Math.hypot(x, z); if (d > 6 && d < R - 1.2 && Math.abs(x) > 2 && !tapado.has(q)) cand.push([azar(x, z, 11) + Math.max(0, (x * .48 + z * .88) / R) * .9, x, z, h]); });
  cand.sort((a, b) => a[0] - b[0]);
  const puestos = [];
  for (const [r, x, z, h] of cand) {
    if (puestos.length >= c.arboles) break;
    if (puestos.some(([a, b]) => Math.hypot(a - x, b - z) < 2.7)) continue;
    puestos.push([x, z]); tapado.add(x + ',' + z);
    const alto = 2 + Math.floor(r * 40 % 2), H = () => elige(B.hoja, azar(x + puestos.length, z, 13));
    if (c.bioma === 'desierto') {
      for (let y = 1; y <= alto; y++) pon(x, h + y, z, elige(B.hoja, azar(x, y, 2)));
      if (r * 90 % 2 > 1) { pon(x + 1, h + 2, z, B.hoja[0]); pon(x + 1, h + 3, z, B.hoja[0]); }
      continue;
    }
    for (let y = 1; y <= alto; y++) pon(x, h + y, z, B.tronco);
    if (c.bioma === 'nevado') {
      for (let n = 0; n < 5; n++) { const rr = [2, 1, 1, 1, 0][n]; for (let i = -rr; i <= rr; i++) for (let j = -rr; j <= rr; j++) if (Math.abs(i) + Math.abs(j) <= rr) pon(x + i, h + 2 + n, z + j, n % 2 || !rr ? '#f3f8fd' : B.hoja[0], B.hoja[(i + j + 4) % 2]); }
    } else {
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let n = 0; n < 3; n++) {
        const lim = r * 60 % 2 > 1 ? [2.1, 1.5, 1][n] : [1.5, 1.5, 1][n]; if (Math.hypot(i, j) > lim) continue;
        pon(x + i, h + alto - 1 + n, z + j, elige(B.hoja, azar(x + i * 3, z + j * 5, n)));
      }
    }
  }
  // islotes
  for (const [cx, cy, cz, rr] of [[-R - 1.5, -5, 3, 1.5], [R + 2.5, 4, -7, 1.9]]) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    const d = Math.hypot(i, j); if (d > rr) continue;
    const X = Math.round(cx) + i, Z = Math.round(cz) + j;
    pon(X, cy, Z, elige(B.suelo, azar(i, j, 1)), B.sub);
    for (let y = 1; y <= Math.round((rr - d) * 1.4); y++) pon(X, cy - y, Z, y > 1 ? '#6b6f7a' : B.sub);
  }
  return { bloques, agua, alt, tapado, faroles, R, lx, lz, B };
}

// ---------------------------------------------------------------- material de bloque
// El raton es una linea que atraviesa la escena: se aparta todo lo que quede cerca de ella, este delante o detras
const RAYO = { uR: { value: new THREE.Vector4(0, 0, 0, 0) }, uD: { value: new THREE.Vector4(0, 0, -1, 4) } };
const APARTA = `
uniform vec4 uR; uniform vec4 uD;
vec3 aparta(vec3 c){
  if(uR.w<.002) return vec3(0.);
  vec3 v=c-uR.xyz; float t=dot(v,uD.xyz); vec3 h=v-uD.xyz*t; float d=length(h);
  float f=smoothstep(uD.w,0.,d)*uR.w*mix(1.,.3,smoothstep(1.,9.,t));
  return (h/(d+.05)*1.0-uD.xyz*.62)*f*uD.w*.5;
}`;
const U = { uT: { value: 0 }, uClan: { value: 0 }, uClanA: { value: new THREE.Color('#2f7dff') }, uClanB: { value: new THREE.Color('#ff4a24') } };
const VPARS = (gira) => `
attribute float aNace; attribute float aMuere; uniform float uT;${APARTA}
float rebota(float p){ float q=p-1.; return 1.+2.4*q*q*q+1.4*q*q; }
void mueve(inout vec3 p){
  float a=clamp((uT-aNace)/.62,0.,1.), m=clamp((uT-aMuere)/.42,0.,1.);
  float s=(a<=0.?0.:rebota(a))*(1.-m);
  p*=s; p.y+=(1.-a)*(1.-a)*7.-m*m*5.;
  if(s>.5&&uR.w>.002) p+=${gira ? 'inverse(mat3(instanceMatrix))*' : ''}aparta((instanceMatrix*vec4(0.,0.,0.,1.)).xyz);
}`;
function materialBloque(clan, gira) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, RAYO);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aTop; attribute vec3 aSide; attribute float aEmi; attribute vec3 aAO1; attribute vec3 aAO2;
      varying vec3 vTop; varying vec3 vSide; varying float vEmi; varying float vAO; varying vec3 vN; varying vec2 vCara; varying float vSem; varying vec3 vPosM; ${VPARS(gira)}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 q=step(vec3(0.),position); vec2 e; float by;
      if(abs(normal.x)>.5){ e=q.yz; by=normal.x>0.?aAO1.x:aAO1.y; vCara=vec2(position.z,position.y)+.5; }
      else if(abs(normal.y)>.5){ e=q.xz; by=normal.y>0.?aAO1.z:aAO2.x; vCara=position.xz+.5; }
      else { e=q.xy; by=normal.z>0.?aAO2.y:aAO2.z; vCara=position.xy+.5; }
      float ni=mod(floor(by/pow(4.,e.x+e.y*2.)+.001),4.); vAO=mix(.42,1.,ni/3.);
      vTop=aTop; vSide=aSide; vEmi=aEmi; vN=normal;
      vec3 org=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vSem=fract(sin(dot(org,vec3(12.98,78.23,37.71)))*43758.5); vPosM=org;
      mueve(transformed);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vTop; varying vec3 vSide; varying float vEmi; varying float vAO; varying vec3 vN; varying vec2 vCara; varying float vSem; varying vec3 vPosM;
      uniform float uClan; uniform vec3 uClanA; uniform vec3 uClanB;
      float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+vSem*91.7)*4375.5); }`)
      .replace('#include <color_fragment>', `
      vec2 px=floor(clamp(vCara,0.,.999)*8.);
      vec3 col=vSide;
      if(vN.y>.5) col=vTop; else if(abs(vN.y)<.5 && px.y>6.-floor(hz(vec2(px.x,3.))*2.)) col=vTop;
      col*=.93+.14*hz(px+vN.xy*7.);
      ${clan ? `if(vN.y>.5 && vEmi<.1){ float lado=vPosM.x-vPosM.z*.35, r=length(vPosM.xz)/16.; float on=smoothstep(r-.06,r,uClan); col=mix(col,lado<0.?uClanA:uClanB,.62*on); if(abs(lado)<.72) col=mix(col,vec3(1.),.85*on); }` : ''}
      diffuseColor.rgb=col*vAO;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vSide*vEmi;');
  };
  return m;
}
const materialSombra = (gira) => {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, RAYO); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VPARS(gira)).replace('#include <begin_vertex>', '#include <begin_vertex>\nmueve(transformed);'); };
  return m;
};
function malla(n, clan = false) {
  const g = new THREE.BoxGeometry(1, 1, 1), at = {};
  for (const [q, t] of [['aTop', 3], ['aSide', 3], ['aEmi', 1], ['aAO1', 3], ['aAO2', 3], ['aNace', 1], ['aMuere', 1]]) {
    at[q] = new THREE.InstancedBufferAttribute(new Float32Array(n * t), t); at[q].setUsage(THREE.DynamicDrawUsage); g.setAttribute(q, at[q]);
  }
  at.aAO1.array.fill(255); at.aAO2.array.fill(255); at.aMuere.array.fill(1e9); at.aNace.array.fill(-10);
  const m = new THREE.InstancedMesh(g, materialBloque(clan, !clan), n);
  m.customDepthMaterial = materialSombra(!clan); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.userData.at = at;
  return m;
}

// ---------------------------------------------------------------- bloques que cambian de figura
// Cada bloque sabe de donde sale (aP0) y a donde va (aP1). uM es el tiempo del viaje, de 0 a 1
const V = { uM: { value: 1 }, uO: { value: new THREE.Vector2() }, uE: { value: new THREE.Vector2() }, uW: { value: 1 }, ...RAYO };
const VUELA = `
attribute vec4 aP0; attribute vec4 aP1; attribute vec4 aR; uniform float uM,uW,uT; uniform vec2 uO;${APARTA}
vec3 gira(vec3 v, vec3 e, float a){ return v*cos(a)+cross(e,v)*sin(a)+e*dot(e,v)*(1.-cos(a)); }
float vuela(inout vec3 p, inout vec3 n){
  float q=clamp((uM-aR.x*.45)/.55,0.,1.), m=q*q*q*(q*(q*6.-15.)+10.), w=sin(m*3.14159265)*uW;
  vec3 e=normalize(aR.yzx-.4998), c=mix(aP0.xyz,aP1.xyz,m); float a=mix(aR.w,6.2831853,m), g=w*(.75+aR.y*.5);
  p*=mix(aP0.w,aP1.w,m)*(1.-.4*min(w,1.)); if(m<1.){ p=gira(p,e,a); n=gira(n,e,a); }
  c.xz=mat2(cos(g),-sin(g),sin(g),cos(g))*c.xz; c.xz*=1.+w*(.16+aR.z*.34); c.y+=w*(aR.z-.42)*7.;
  float o=mix(uO.x,uO.y,m); if(o>0.) c.y+=o*(sin(c.x*.32+uT*1.25)+sin(c.z*.42-uT*.9)+sin((c.x+c.z)*.17+uT*.6))*.95;
  c+=aparta(c)*(1.-min(w,1.));
  p+=c; return m;
}`;
function bandada(n) {
  const caja = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(), at = {};
  g.index = caja.index; g.setAttribute('position', caja.attributes.position); g.setAttribute('normal', caja.attributes.normal); g.instanceCount = n;
  for (const [q, t] of [['aP0', 4], ['aP1', 4], ['aT0', 3], ['aS0', 3], ['aT1', 3], ['aS1', 3], ['aR', 4]]) { at[q] = new THREE.InstancedBufferAttribute(new Float32Array(n * t), t); g.setAttribute(q, at[q]); }
  for (let i = 0; i < n; i++) at.aR.array.set([0, azar(i, 3, 21), azar(i, 5, 22), 0], i * 4);
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, V, { uT: U.uT });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aT0; attribute vec3 aS0; attribute vec3 aT1; attribute vec3 aS1; varying vec3 vTop; varying vec3 vSide; varying vec3 vN; varying vec2 vCara; varying float vSem; varying float vE; uniform vec2 uE; ${VUELA}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      vec3 pV=position; float mV=vuela(pV,objectNormal); vN=normal; vTop=mix(aT0,aT1,mV); vSide=mix(aS0,aS1,mV); vSem=aR.y; vE=mix(uE.x,uE.y,mV);
      vCara=(abs(normal.x)>.5?position.zy:abs(normal.y)>.5?position.xz:position.xy)+.5;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=pV;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vTop; varying vec3 vSide; varying vec3 vN; varying vec2 vCara; varying float vSem; varying float vE;
      float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+vSem*91.7)*4375.5); }`)
      .replace('#include <color_fragment>', `vec2 px=floor(clamp(vCara,0.,.999)*8.); vec3 col=vN.y>.5?vTop:vSide;
      if(abs(vN.y)<.5 && px.y>6.-floor(hz(vec2(px.x,3.))*2.)) col=vTop; col*=.93+.14*hz(px+vN.xy*7.); diffuseColor.rgb=col;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=col*vE;');
  };
  const o = new THREE.Mesh(g, m), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  dm.onBeforeCompile = (s) => { Object.assign(s.uniforms, V, { uT: U.uT }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VUELA).replace('#include <begin_vertex>', 'vec3 transformed=position; vec3 nV=vec3(0.,1.,0.); vuela(transformed,nV);'); };
  o.customDepthMaterial = dm; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.at = at;
  return o;
}

const pinta = (hex) => { AC = hex; AC2 = '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), .22).getHexString(); };

// ---------------------------------------------------------------- escena
export function crearEscena(lienzo, { quieto = false, movil = false, acento, figura, alBajar } = {}) {
  if (acento) pinta(acento);
  const r3 = new THREE.WebGLRenderer({ canvas: lienzo, alpha: false, antialias: true, powerPreference: 'high-performance' });
  r3.debug.checkShaderErrors = false; r3.shadowMap.enabled = true; r3.shadowMap.type = THREE.PCFShadowMap; r3.shadowMap.autoUpdate = false;
  r3.toneMapping = THREE.ACESFilmicToneMapping; r3.toneMappingExposure = 1.12;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 320), mundo = new THREE.Group(); mundo.visible = false; esc.add(mundo);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x332222, 1), sol = new THREE.DirectionalLight(0xffffff, 1), contra = new THREE.DirectionalLight(0xff4a24, 1);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04;
  Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 60 }); contra.position.set(6, 5, -14); esc.add(hemi, sol, sol.target, contra);

  const tierra = malla(MAX, true); mundo.add(tierra); tierra.count = 0; let tope = 0;
  const cero = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < MAX; i++) tierra.setMatrixAt(i, cero);
  const at = tierra.userData.at, libres = [...Array(MAX).keys()].reverse(), sitio = new Map(), muriendo = [];

  // agua
  const matAgua = new THREE.MeshLambertMaterial({ color: '#3f9ce8', transparent: true, opacity: .82 });
  matAgua.onBeforeCompile = (s) => { Object.assign(s.uniforms, RAYO); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + APARTA).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=aparta((instanceMatrix*vec4(0.,0.,0.,1.)).xyz);'); };
  const gA = new THREE.BoxGeometry(1, .82, 1), agua = new THREE.InstancedMesh(gA, matAgua, 260); agua.count = 0; agua.receiveShadow = true; agua.frustumCulled = false; mundo.add(agua);
  const NC = 90, cascada = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .8, .5), new THREE.MeshLambertMaterial({ color: '#9ad2ff', transparent: true, opacity: .8 }), NC); cascada.count = 0; cascada.frustumCulled = false; mundo.add(cascada);
  let bocas = [];

  // portal
  const portal = new THREE.Mesh(new THREE.CircleGeometry(3.05, 40), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, uniforms: { uT: U.uT, uV: { value: 0 }, uA: { value: new THREE.Color(AC) } },
    vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uT,uV; uniform vec3 uA; varying vec2 u;
      void main(){ vec2 p=(floor(u*11.)+.5)/11.; float r=length(p), a=atan(p.y,p.x); float o=sin(a*3.+r*9.-uT*2.6)*.5+.5, w=sin(a*2.-r*13.+uT*1.7)*.5+.5;
      vec3 c=mix(uA*.45,uA*1.15,o); c=mix(c,mix(uA,vec3(1.,.95,.85),.62),smoothstep(.72,1.,w*o+.25*(1.-r))); gl_FragColor=vec4(c*1.25,uV*.96); }`
  })); portal.position.set(0, 4, -3); mundo.add(portal);

  // brillo barato: un punto difuso en cada luz
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,190,110,1)'); gr.addColorStop(.3, 'rgba(255,130,60,.35)'); gr.addColorStop(1, 'rgba(255,90,30,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
  const brillo = new THREE.CanvasTexture(cv), luces = [], halos = [];
  for (let i = 0; i < 5; i++) {
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); h.scale.setScalar(i ? 3.4 : 13); h.visible = false; mundo.add(h); halos.push(h);
    const l = new THREE.PointLight(i ? '#ffab5e' : AC, 0, i ? 9 : 15, 1.6); esc.add(l); luces.push(l);
  }

  // gente
  const NG = 30, cuerpo = malla(NG), cabeza = malla(NG), piernas = malla(NG), marca = malla(NG); mundo.add(cuerpo, cabeza, piernas, marca);
  const ROPA = ['#ff4a24', '#3d8bff', '#ffd166', '#8b5cf6', '#34c98a', '#f3f4f6', '#f472b6'], PIEL = ['#f0c6a2', '#c98d62', '#8c5c3c', '#e2ad80'], PELO = ['#2b1d16', '#5b3a22', '#c58b3f', '#1a1a22', '#8a3b1f'];
  const C = new THREE.Color(), tinta = (a, i, hex) => { C.set(hex); a.setXYZ(i, C.r, C.g, C.b); };
  const gente = [...Array(NG)].map((_, i) => {
    tinta(cuerpo.userData.at.aTop, i, ROPA[i % 7]); tinta(cuerpo.userData.at.aSide, i, ROPA[i % 7]); tinta(piernas.userData.at.aTop, i, '#2b3350'); tinta(piernas.userData.at.aSide, i, i % 3 ? '#2b3350' : '#3a3a42');
    tinta(cabeza.userData.at.aTop, i, PELO[i % 5]); tinta(cabeza.userData.at.aSide, i, PIEL[i % 4]); tinta(marca.userData.at.aTop, i, '#ffffff'); tinta(marca.userData.at.aSide, i, '#ffffff');
    return { x: 0, z: 0, tx: 0, tz: 0, px: 0, pz: 0, p: 1, y: 0, giro: 0, vel: 1.5 + (i % 5) * .22, pausa: i * .13, on: false };
  });

  // lluvia y nieve
  const NP = movil ? 200 : 340, gp = new THREE.BoxGeometry(1, 1, 1), pa = new Float32Array(NP * 4); for (let i = 0; i < NP; i++) { const a = azar(i, 1) * 6.283, d = Math.sqrt(azar(i, 2)) * 17; pa.set([Math.cos(a) * d, azar(i, 3) * 26, Math.sin(a) * d, azar(i, 4)], i * 4); }
  const cielo = new THREE.InstancedMesh(gp, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: U.uT, uV: { value: 0 }, uN: { value: 0 } },
    vertexShader: `attribute vec4 aP; uniform float uT,uN; varying float vA; void main(){ float v=mix(22.,3.2,uN)*(.8+aP.w*.4); vec3 c=aP.xyz; c.y=mod(aP.y-uT*v,26.)-7.; c.x+=mix(0.,sin(uT*.9+aP.w*20.)*.8,uN);
      vec3 s=mix(vec3(.045,.95,.045),vec3(.17),uN); vA=smoothstep(-7.,-3.,c.y)*smoothstep(19.,15.,c.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position*s+c,1.); }`,
    fragmentShader: 'uniform float uV,uN; varying float vA; void main(){ gl_FragColor=vec4(mix(vec3(.62,.8,1.),vec3(1.),uN),uV*vA*mix(.6,.95,uN)); }'
  }), NP); gp.setAttribute('aP', new THREE.InstancedBufferAttribute(pa, 4)); cielo.frustumCulled = false; esc.add(cielo);

  // nubes
  const nubes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .9 }), 40), DN = []; nubes.frustumCulled = false; esc.add(nubes);
  for (const [cx0, cy0, cz0, n] of [[15, 8, -9, 9], [14, -7, 2, 8]]) for (let i = 0; i < n; i++) DN.push([cx0 + (i % 5) * 1.1 - 2.2, cy0 + (i > 4 ? .8 : 0), cz0 + (i % 2) * 1.2 + (i > 4 ? .4 : 0), 1.4 + azar(i, cx0) * .5, .8 + azar(i, 7) * .3, 1.4]);
  nubes.count = DN.length;

  // particulas sueltas y monedas
  const NX = 420, chispas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), NX), X = [...Array(NX)].map(() => ({ v: 0 })); chispas.frustumCulled = false; chispas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NX * 3), 3); mundo.add(chispas); let ix = 0;
  const NO = 110, oro = malla(NO), O = []; mundo.add(oro); for (let i = 0; i < NO; i++) { tinta(oro.userData.at.aTop, i, '#ffe27a'); tinta(oro.userData.at.aSide, i, '#ffc02e'); oro.userData.at.aEmi.setX(i, .45); }

  // bandada: los bloques que forman cada figura
  const NB = 2900, banda = bandada(NB), at2 = banda.userData.at, hechas = {}; banda.visible = false; esc.add(banda);
  let origen = '', destino = '', m = 1, dura = 1, plano = null, desliza = 0, base = 0, t0 = 0;
  const rot0 = new THREE.Vector3(), rot1 = new THREE.Vector3(), cam0 = {};
  const dame = (n) => (n === 'isla' ? { L: [...sitio.values()].map(({ b }) => ({ x: b.x, y: b.y, z: b.z, s: 1, t: b.top, d: b.side })) } : hechas[n] || (hechas[n] = figura(n)));
  const cual = (n) => hechas[n] || {};
  const C1 = new THREE.Color();
  // escribe una figura en el lado 0 (de donde salen) o 1 (a donde van)
  const cuantos = [NB, NB];
  function cuenta(n) {
    const fg = dame(n); if (fg.buf) return fg;
    const L = fg.L.map((v, i) => [v.y + azar(i, 7) * 5, v]).sort((x, y) => x[0] - y[0]), p = new Float32Array(NB * 4), t = new Float32Array(NB * 3), d = new Float32Array(NB * 3), k = L.length, tonos = {};
    const tono = (c) => tonos[c] || (tonos[c] = C1.set(c).toArray());
    for (let i = 0; i < NB; i++) {
      const v = L[i]?.[1];
      if (v) { p[i * 4] = v.x; p[i * 4 + 1] = v.y; p[i * 4 + 2] = v.z; p[i * 4 + 3] = v.s; const a = tono(v.t); t.set(a, i * 3); d.set(v.d ? tono(v.d) : a, i * 3); continue; }
      // los que sobran quedan flotando alrededor o se esconden
      const an = azar(i, 1, 4) * 6.283, l = 12 + azar(i, 2, 4) * 16, a = tono(L[i % k][1].t); p.set([Math.cos(an) * l, (azar(i, 3, 4) - .5) * 24, Math.sin(an) * l, n !== 'isla' && i < k + 90 ? .12 + azar(i, 5, 4) * .26 : 0], i * 4);
      t.set(a, i * 3); d.set(a, i * 3);
    }
    fg.buf = [p, t, d]; fg.k = k; return fg;
  }
  function vuelca(n, lado) {
    const fg = cuenta(n), [p, t, d] = fg.buf; at2['aP' + lado].array.set(p); at2['aT' + lado].array.set(t); at2['aS' + lado].array.set(d);
    if (lado) for (let i = 0; i < NB; i++) at2.aR.array[i * 4] = Math.min(1, Math.max(0, .7 * (1 - Math.min(1, i / fg.k)) + .3 * azar(i, 9, 2)));
    cuantos[lado] = Math.min(NB, fg.k + 90); banda.geometry.instanceCount = Math.max(...cuantos);
    V.uO.value.setComponent(lado, fg.ola ? 1 : 0); V.uE.value.setComponent(lado, fg.brillo || 0);
  }
  const sube = () => { for (const q in at2) at2[q].needsUpdate = true; };
  // si cambian de destino en pleno vuelo, siguen desde donde estan
  function congela() {
    const A = at2, wv = V.uW.value, ox = V.uO.value.x, oy = V.uO.value.y; let em = 0;
    for (let i = 0; i < NB; i++) {
      const r = A.aR.array, q = Math.min(1, Math.max(0, (m - r[i * 4] * .45) / .55)), k = q * q * q * (q * (q * 6 - 15) + 10), w = Math.sin(k * Math.PI) * wv, j = i * 4, p = A.aP0.array, z = A.aP1.array, mx = (o) => p[j + o] + (z[j + o] - p[j + o]) * k;
      const g = w * (.75 + r[j + 1] * .5), c = Math.cos(g), s = Math.sin(g), x = mx(0), zz = mx(2), e = 1 + w * (.16 + r[j + 2] * .34), X = (c * x + s * zz) * e, Z = (-s * x + c * zz) * e, o = ox + (oy - ox) * k;
      let Y = mx(1) + w * (r[j + 2] - .42) * 7; if (o > 0) Y += o * (Math.sin(X * .32 + T * 1.25) + Math.sin(Z * .42 - T * .9) + Math.sin((X + Z) * .17 + T * .6)) * .95;
      const sc = mx(3) * (1 - .4 * Math.min(w, 1)); p[j] = X; p[j + 1] = Y; p[j + 2] = Z; p[j + 3] = sc; r[j + 3] = k < 1 ? (r[j + 3] + (6.2831853 - r[j + 3]) * k) % 6.2831853 : 0;
      for (const n of ['aT', 'aS']) for (let h = 0; h < 3; h++) { const a = A[n + 0].array, b = A[n + 1].array; a[i * 3 + h] += (b[i * 3 + h] - a[i * 3 + h]) * k; }
      em += k;
    }
    cuantos[0] = Math.max(...cuantos); V.uE.value.x += (V.uE.value.y - V.uE.value.x) * em / NB; V.uO.value.x = 0;
  }
  // lo que estaba en el lado 1 pasa a ser la salida
  function pasa() {
    if (destino === 'isla') vuelca('isla', 0); else for (const q of ['aP', 'aT', 'aS']) at2[q + 0].array.set(at2[q + 1].array); cuantos[0] = Math.max(...cuantos);
    for (let i = 0; i < NB; i++) at2.aR.array[i * 4 + 3] = 0; V.uO.value.x = V.uO.value.y; V.uE.value.x = V.uE.value.y;
  }
  function cambia(n, fuerza = 1) {
    if (!destino) { destino = n; vuelca(n, 0); vuelca(n, 1); sube(); m = 1; base = 0; t0 = T; return; }
    rot0.set(banda.rotation.x, Math.atan2(Math.sin(banda.rotation.y), Math.cos(banda.rotation.y)), banda.rotation.z); if (m >= 1 && destino === 'isla') rot0.set(0, 0, 0);
    if (m < 1) congela(); else pasa();
    V.uW.value = fuerza; origen = destino; destino = n; vuelca(n, 1); sube(); m = quieto ? 1 : 0; base = rot0.y; t0 = T; viva(2.4);
  }
  function posa() {
    const g = cual(destino); if (destino === 'isla' || quieto) return rot1.set(quieto ? g.tumba || 0 : 0, quieto ? g.mira || 0 : 0, 0);
    return rot1.set(g.tumba || 0, g.gira ? base + (T - t0) * g.gira : g.ola ? 0 : Math.sin(T * .55) * (g.vaiven ?? .42) + rx * .3 + (g.mira || 0), g.rueda ? Math.sin(T * 1.05) * g.rueda : 0);
  }

  // el cielo se pinta aqui dentro: repintarlo desde la pagina en cada cambio de seccion era muy caro
  const cs = { ga: new THREE.Color(), gb: new THREE.Color(), gx: .7, hay: false }; let ancho = 1, alto = 1;
  const pantalla = (c, v) => c.set(v).convertLinearToSRGB();
  const MC = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uGa: { value: new THREE.Color(0x3a1410) }, uGb: { value: new THREE.Color(0x120a10) }, uGx: { value: .7 } },
    vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `uniform vec3 uGa,uGb; uniform float uGx; varying vec2 u;
      void main(){ vec3 c=mix(uGb,vec3(.0314,.0353,.0471),clamp((1.-u.y)/.94,0.,1.)); float d=length((u-vec2(uGx,.54))/vec2(.75,.7));
      c=mix(c,uGa,1.-clamp(d/.72,0.,1.)); gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.,1.); }`
  }), fondo = new THREE.Mesh(new THREE.CircleGeometry(4, 3), MC); fondo.frustumCulled = false; fondo.renderOrder = -1000; esc.add(fondo);

  // estrellas de la noche, detras de todo
  const EST = [[0.324,0.106,1.0,0.58],[0.821,0.066,2.0,0.54],[0.215,0.06,1.0,0.46],[0.091,0.297,1.0,0.66],[0.947,0.441,1.0,0.54],[0.577,0.278,1.0,0.74],[0.557,0.093,2.0,0.46],[0.118,0.216,1.0,0.66],[0.103,0.4,1.0,0.34],[0.548,0.044,1.0,0.28],[0.496,0.372,1.5,0.64],[0.586,0.317,1.0,0.4],[0.699,0.171,2.0,0.54],[0.495,0.24,2.0,0.47],[0.98,0.083,1.0,0.46],[0.152,0.342,1.0,0.27],[0.765,0.401,1.0,0.69],[0.34,0.245,1.5,0.5],[0.069,0.066,1.0,0.38],[0.061,0.491,1.5,0.57],[0.285,0.27,1.0,0.58],[0.941,0.249,1.5,0.56],[0.059,0.538,1.0,0.31],[0.398,0.642,1.0,0.5],[0.449,0.385,1.5,0.69],[0.864,0.195,1.0,0.46],[0.683,0.266,1.0,0.37],[0.176,0.162,1.5,0.37],[0.831,0.128,1.0,0.39],[0.419,0.258,1.0,0.53],[0.69,0.361,1.0,0.56],[0.457,0.61,2.0,0.73],[0.392,0.279,1.5,0.3],[0.062,0.047,1.0,0.35],[0.11,0.421,2.0,0.3],[0.151,0.071,1.0,0.43],[0.07,0.146,1.0,0.44],[0.955,0.422,1.0,0.49],[0.849,0.695,1.5,0.48],[0.312,0.101,1.0,0.62],[0.479,0.484,1.0,0.51],[0.951,0.37,2.0,0.32],[0.914,0.531,1.0,0.4],[0.696,0.183,1.0,0.43],[0.356,0.156,2.0,0.52],[0.33,0.156,1.0,0.66]];
  const ge = new THREE.BoxGeometry(1, 1, .001), ae = new Float32Array(EST.flat()); ge.setAttribute('aE', new THREE.InstancedBufferAttribute(ae, 4));
  const estrellas = new THREE.InstancedMesh(ge, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uP: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'attribute vec4 aE; uniform vec2 uP; varying vec2 u; varying float a; void main(){ u=position.xy*2.; a=aE.w; gl_Position=vec4(aE.x*2.-1.+position.x*aE.z*4./uP.x,1.-aE.y*2.+position.y*aE.z*4./uP.y,1.,1.); }',
    fragmentShader: 'varying vec2 u; varying float a; void main(){ gl_FragColor=vec4(1.,1.,1.,a*max(0.,1.-length(u))); }'
  }), EST.length); estrellas.frustumCulled = false; estrellas.renderOrder = -999; estrellas.visible = false; esc.add(estrellas);

  const M = new THREE.Matrix4(), IM = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const planta = (m, i, x, y, z, sx, sy, sz, ry = 0, rx = 0) => { E.set(rx, ry, 0, 'YXZ'); m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E), S.set(sx, sy, sz))); };
  const chispa = (x, y, z, vx, vy, vz, vida, col, tam, g = 14) => { const p = X[ix]; Object.assign(p, { x, y, z, vx, vy, vz, v: vida, V: vida, tam, g }); C.set(col); chispas.instanceColor.setXYZ(ix, C.r, C.g, C.b); chispas.instanceColor.needsUpdate = true; ix = (ix + 1) % NX; };

  const BASE = { clima: 'despejado', faroles: true, portal: true };
  let cfg = null, dat = null, T = 0, vivo = true, visible = true, giro = 0, giroD = 0, vGiro = 0, rx = 0, ry = 0, xr = 0, yr = 0, clan = 0, clanD = 0, avisos = {}, k0 = 0, nivel = 0;
  let nv = 1, bl = 0, hayRaton = false, cuadro = 0; const C2 = new THREE.Color(), cLuz = new THREE.Color(AC); let iLuz = 1.9;
  U.uClanB.value.set(AC); portal.material.uniforms.uA.value.set(AC);
  // calidad: se mide lo que tarda la grafica en dibujar y se elige. pr: resolucion, som: cada cuantas imagenes se rehacen las sombras
  const NIVEL = [{ pr: 1.5, som: 2, luz: true }, { pr: 1.25, som: 3, luz: true }, { pr: movil ? 1 : .85, som: 0, luz: false }, { pr: movil ? .85 : .7, som: 0, luz: false }];
  let hasta = 0, parado = true, listo = false, ritmo = 1, ant = performance.now();
  const ahoraMismo = () => performance.now();
  const sigue = () => { if (parado && vivo && listo && visible) { parado = false; ant = ahoraMismo(); requestAnimationFrame(paso); } };
  const viva = (seg) => { hasta = Math.max(hasta, ahoraMismo() + seg * 1000); sigue(); };
  const ponNivel = (n) => { nivel = n; r3.setPixelRatio(Math.min(devicePixelRatio || 1, NIVEL[n].pr)); sol.castShadow = NIVEL[n].som > 0; };
  // los programas de la grafica se preparan sin parar la pagina, con y sin las luces de la isla
  const prepara = async () => {
    const pasada = (si) => { luces.forEach((l, i) => { l.visible = si && (NIVEL[nivel].luz || !i); }); return r3.compileAsync(esc, cam).catch(() => { }); };
    const isla = pasada(true), banda1 = pasada(false); await Promise.all([isla, banda1]);
  };
  const gl = r3.getContext(), punto = new Uint8Array(4);
  const cuesta = () => { const t = ahoraMismo(); r3.shadowMap.needsUpdate = sol.castShadow; r3.render(esc, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punto); return ahoraMismo() - t; };
  const luzA = {}, tomaHora = (h) => { const o = HORAS[h]; return { cielo: new THREE.Color(o.cielo), tierra: new THREE.Color(o.tierra), amb: o.amb, sol: new THREE.Color(o.sol), solI: o.solI, pos: new THREE.Vector3(...o.pos), contra: new THREE.Color(o.contra === 'AC' ? AC : o.contra), contraI: o.contraI, farol: o.farol }; };
  let meta = tomaHora('noche'); Object.assign(luzA, tomaHora('noche'));

  // ------------------------------------------------------------ aplicar config
  function oclusion(b, B, i) {
    const h = (x, y, z) => B.has(K(x, y, z)) ? 1 : 0, { x, y, z } = b, o = [];
    for (const [ax, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
      let by = 0; const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = [x, y, z]; n[ax] += s;
      for (let c = 0; c < 4; c++) {
        const du = c & 1 ? 1 : -1, dv = c & 2 ? 1 : -1, p1 = [...n], p2 = [...n], p3 = [...n]; p1[u] += du; p2[v] += dv; p3[u] += du; p3[v] += dv;
        const a = h(...p1), d = h(...p2), e = h(...p3); by += (a && d ? 0 : 3 - a - d - e) * 4 ** c;
      }
      o.push(by);
    }
    at.aAO1.setXYZ(i, o[0], o[1], o[2]); at.aAO2.setXYZ(i, o[3], o[4], o[5]);
  }
  function aplica(nueva) {
    const t0 = performance.now(), antes = cfg; cfg = { ...nueva };
    const terreno = !antes || ['bioma', 'tamano', 'arboles', 'portal', 'faroles'].some((q) => antes[q] !== cfg[q]);
    let cambios = 0;
    if (terreno) {
      const oculta = quieto || (destino && !mundo.visible); dat = generar(cfg); const { bloques } = dat, vistos = new Map();
      bloques.forEach((b, q) => { const { x, y, z } = b; for (const [a, c, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!bloques.has(K(x + a, y + c, z + d))) { vistos.set(q, b); break; } });
      const primera = !antes;
      sitio.forEach((s, q) => { if (!vistos.has(q)) { at.aMuere.setX(s.i, oculta ? T - 9 : T + azar(s.i, 3) * .18); muriendo.push([T + .8, s.i]); sitio.delete(q); cambios++; } });
      vistos.forEach((b, q) => {
        let s = sitio.get(q); const col = b.top + b.side;
        if (!s) {
          if (!libres.length) { const m = muriendo.shift(); if (!m) return; libres.push(m[1]); } s = { i: libres.pop(), col, b }; sitio.set(q, s); cambios++; if (s.i >= tope) tierra.count = tope = s.i + 1;
          tierra.setMatrixAt(s.i, M.makeTranslation(b.x, b.y, b.z)); const d = Math.hypot(b.x, b.z);
          at.aNace.setX(s.i, oculta ? T - 9 : T + (primera ? .15 + d * .055 + (b.y + 8) * .045 + azar(b.x, b.z, 9) * .25 : .1 + azar(b.x, b.z + b.y, 9) * .35 + Math.max(0, b.y) * .05)); at.aMuere.setX(s.i, 1e9);
        } else if (s.col === col) { oclusion(b, bloques, s.i); return; }
        else { s.col = col; s.b = b; cambios++; if (!oculta) at.aNace.setX(s.i, T - .22 + azar(b.x, b.z, 5) * .3); }
        tinta(at.aTop, s.i, b.top); tinta(at.aSide, s.i, b.side); at.aEmi.setX(s.i, b.emi); oclusion(b, bloques, s.i);
      });
      tierra.instanceMatrix.needsUpdate = true; for (const a of Object.values(at)) a.needsUpdate = true; tierra.boundingSphere = null;
      const hielo = cfg.bioma === 'nevado'; matAgua.color.set(dat.B.agua); agua.count = hielo ? 0 : dat.agua.length; dat.agua.forEach(([x, z], i) => { if (i < 260) agua.setMatrixAt(i, M.makeTranslation(x, -.06, z)); }); agua.instanceMatrix.needsUpdate = true;
      bocas = hielo ? [] : dat.agua.filter((a) => a[2]); cascada.count = bocas.length ? NC : 0;
      dat.faroles.forEach(([x, y, z], i) => { halos[i + 1].position.set(x, y, z); luces[i + 1].position.set(x, y + .2, z); }); luces[0].position.set(0, 4, -1.2); halos[0].position.set(0, 4, -2.4);
      if (destino === 'isla' && m < 1) { vuelca('isla', 1); sube(); } viva(2.5);
    }
    while (gente.filter((g) => g.on).length < cfg.jugadores) entra(gente.find((g) => !g.on));
    gente.forEach((g, i) => { if (i >= cfg.jugadores && g.on) { g.on = false; if (antes && !quieto) for (let n = 0; n < 6; n++) chispa(g.x, g.y + 1, g.z, (Math.random() - .5) * 3, 2 + Math.random() * 2, (Math.random() - .5) * 3, .5, '#ffffff', .14); } });
    viva(3); meta = tomaHora(cfg.hora); if (quieto || !antes) Object.assign(luzA, tomaHora(cfg.hora));
    return { ms: performance.now() - t0, cambios: antes ? Math.max(cambios, 0) : cambios, bloques: sitio.size };
  }
  const anda = (x, z) => { const h = dat.alt.get(x + ',' + z); return h === undefined || dat.tapado.has(x + ',' + z) ? null : h; };
  function entra(g) {
    let x = 0, z = 1; for (let n = 0; n < 40; n++) { const a = Math.random() * 6.283, d = Math.random() * dat.R * .8; x = Math.round(Math.cos(a) * d); z = Math.round(Math.sin(a) * d); if (anda(x, z) !== null) break; }
    Object.assign(g, { on: true, x, z, tx: x, tz: z, px: x, pz: z, p: 1, y: anda(x, z) ?? 0, pausa: Math.random() * 1.5 });
  }

  // ------------------------------------------------------------ comandos
  const api = {
    aplica,
    acento(hex) { pinta(hex); for (const q in hechas) delete hechas[q]; portal.material.uniforms.uA.value.set(AC); U.uClanB.value.set(AC); luces[0].color.set(AC); if (cfg) { const c = cfg; cfg = { ...cfg, bioma: '' }; aplica(c); } if (destino && destino !== 'isla') cambia(destino, .5); },
    // plano: que figura toca y desde donde se mira
    ve(p, ya) { plano = p; if (ya) for (const q in cam0) delete cam0[q]; if (p.forma !== destino) cambia(p.forma); viva(2); },
    // figura nueva con el mismo nombre (otra pieza, otro color)
    // deja lista una figura antes de que haga falta
    adelanta(n) { if (n !== 'isla') cuenta(n); }, calienta() { if (!tibia && !mundo.visible) { tibia = 1; viva(.1); } },
    renueva(n) { delete hechas[n]; if (destino === n) cambia(n, .8); },
    estalla() { if (!quieto && destino !== 'isla' && m >= 1) cambia(destino, 1.7); },
    desliza(v) { desliza = v; viva(.6); }, despierta() { viva(1.2); },
    gira(d) { giroD += d; vGiro = d; viva(2); }, raton(x, y) { rx = x / ancho * 2 - 1; ry = y / alto * 2 - 1; hayRaton = true; viva(.8); },
    suelta() { hayRaton = false; viva(.8); },
    al(q, f) { avisos[q] = f; }, pausa(si) { visible = !si; viva(1.5); }, enVuelo: () => m < 1, nivel: () => nivel,
    oro() {
      viva(16);
      for (let i = 0; i < NO; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * dat.R * .78; O[i] = { x: Math.cos(a) * d, z: Math.sin(a) * d, y: 11 + Math.random() * 13, vy: 0, on: true, r: Math.random() * 6, quieta: 0 }; }
      oro.count = NO;
    },
    clanes(si) { viva(4); clanD = si ? 1.12 : 0; gente.forEach((g, i) => { const c = si ? (g.x - g.z * .35 < 0 ? '#2f7dff' : AC) : ROPA[i % 7]; g.bando = si ? (g.x - g.z * .35 < 0 ? -1 : 1) : 0; tinta(cuerpo.userData.at.aTop, i, c); tinta(cuerpo.userData.at.aSide, i, c); tinta(marca.userData.at.aSide, i, c); tinta(marca.userData.at.aTop, i, c); marca.userData.at.aEmi.setX(i, .8); }); for (const m of [cuerpo, marca]) for (const a of ['aTop', 'aSide', 'aEmi']) m.userData.at[a].needsUpdate = true; },
    fuegos() {
      viva(4); if (quieto) return; let n = 0; const tira = () => {
        const a = Math.random() * 6.283, x = Math.cos(a) * 5, z = Math.sin(a) * 5, y = 9 + Math.random() * 3, c = [AC, '#ffd166', '#7ab8ff', '#f8bcd6', '#ffffff'][n % 5];
        for (let i = 0; i < 54; i++) { const u = Math.random() * 2 - 1, f = Math.random() * 6.283, s = Math.sqrt(1 - u * u), v = 6 + Math.random() * 1.5; chispa(x, y, z, Math.cos(f) * s * v, u * v + 1, Math.sin(f) * s * v, 1 + Math.random() * .5, i % 4 ? c : '#ffffff', .2, 6); }
        if (++n < 5) setTimeout(tira, 260);
      }; tira();
    },
    estado: () => ({ jugadores: cfg.jugadores, monedas: O.filter((o) => o && o.on).length, bloques: sitio.size }),
    rompe(px, py) {
      viva(3);
      if (!mundo.visible) return false;
      const r = lienzo.getBoundingClientRect(), v = new THREE.Vector2((px - r.left) / r.width * 2 - 1, -((py - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, cam);
      const h = rc.intersectObject(tierra, false)[0]; if (!h) return false; const i = h.instanceId; if (at.aMuere.getX(i) < 1e8) return false;
      at.aMuere.setX(i, T); at.aNace.setX(i, T + 1.9); setTimeout(() => { at.aMuere.setX(i, 1e9); at.aMuere.needsUpdate = true; }, 1700); at.aMuere.needsUpdate = true;
      tierra.getMatrixAt(i, M); P.setFromMatrixPosition(M); const { x, y, z } = P; C.setRGB(at.aSide.getX(i), at.aSide.getY(i), at.aSide.getZ(i)); const c = '#' + C.getHexString();
      if (!quieto) for (let n = 0; n < 12; n++) chispa(x, y, z, (Math.random() - .5) * 6, 2 + Math.random() * 4, (Math.random() - .5) * 6, .7, c, .22);
      setTimeout(() => { at.aNace.needsUpdate = true; }, 460); return true;
    },
    calidad(n) { return baja(n); }, noche(si) { estrellas.visible = si; viva(.5); },
    // cielo de la seccion: colores y centro del brillo
    cielo(a, b, x) { pantalla(cs.ga, a); pantalla(cs.gb, b); cs.gx = x; if (!cs.hay) { cs.hay = true; MC.uniforms.uGa.value.copy(cs.ga); MC.uniforms.uGb.value.copy(cs.gb); MC.uniforms.uGx.value = x; } viva(1.6); },
    mide() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; ancho = w; alto = h; estrellas.material.uniforms.uP.value.set(w, h); r3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); viva(1); }, salta(t) { T += t; for (let i = 0; i < t * 20; i++) k0 += .05; }
  };

  // ------------------------------------------------------------ bucle
  const mezcla = (a, b, k) => a + (b - a) * k;
  let lentas = [], salta1 = 0, tibia = 0, revisado = 0;
  function paso() {
    const ahora = ahoraMismo();
    if (!vivo || !visible || !listo || document.hidden || !plano || (destino === 'isla' && !dat)) { parado = true; return; }
    const hueco = ahora - ant, activo = ahora < hasta || m < 1;
    // en pantallas de 240 Hz no hace falta dibujar 240 veces por segundo
    if (hueco < 6.4) { requestAnimationFrame(paso); return; }
    // sin nadie tocando: en equipos buenos sigue moviendose un rato; en los demas se queda quieta y no gasta nada
    const reposo = !activo && (quieto || ahora > hasta + (nivel === 0 ? 25000 : destino === 'isla' && nivel === 1 ? 12000 : 0));
    if (!activo && hueco < (nivel ? 30 : 15)) { requestAnimationFrame(paso); return; }
    // los viajes van por reloj: en un equipo lento se ven menos imagenes, pero duran lo mismo
    const real = Math.min(.4, hueco / 1000), dt = Math.min(.05, real); ant = ahora;
    ritmo = mezcla(ritmo, reposo ? 0 : 1, 1 - Math.exp(-real * (reposo ? 3 : 9)));
    if (reposo && ritmo < .03) { parado = true; return; }
    requestAnimationFrame(paso);
    T += real * ritmo; U.uT.value = T; const k = 1 - Math.exp(-(dt + k0) * 3.2); k0 = 0;
    while (muriendo.length && muriendo[0][0] < T) { const i = muriendo.shift()[1]; tierra.setMatrixAt(i, cero); libres.push(i); tierra.instanceMatrix.needsUpdate = true; }

    // luz
    luzA.cielo.lerp(meta.cielo, k); luzA.tierra.lerp(meta.tierra, k); luzA.sol.lerp(meta.sol, k); luzA.contra.lerp(meta.contra, k); luzA.pos.lerp(meta.pos, k);
    for (const q of ['amb', 'solI', 'contraI', 'farol']) luzA[q] = mezcla(luzA[q], meta[q], k);
    const cf = cfg || BASE, gris = cf.clima === 'despejado' ? 1 : .72; luzA.g = mezcla(luzA.g ?? 1, gris, k);
    hemi.color.copy(luzA.cielo); hemi.groundColor.copy(luzA.tierra); hemi.intensity = luzA.amb; sol.color.copy(luzA.sol); sol.intensity = luzA.solI * luzA.g; sol.position.copy(luzA.pos).multiplyScalar(1.6); contra.color.copy(luzA.contra); contra.intensity = luzA.contraI;
    const parpa = 1 + Math.sin(T * 9) * .04;
    luces.forEach((l, i) => { const on = i ? cf.faroles : cf.portal; l.userData.v = mezcla(l.userData.v || 0, on ? 1 : 0, k); const f = l.userData.v * luzA.farol; l.intensity = mundo.visible ? f * (i ? 26 : 46) * parpa : 0; halos[i].visible = f > .02; halos[i].material.opacity = f * (i ? .75 : .5) * parpa; });
    MC.uniforms.uGa.value.lerp(cs.ga, 1 - Math.exp(-real * 5)); MC.uniforms.uGb.value.lerp(cs.gb, 1 - Math.exp(-real * 5)); MC.uniforms.uGx.value = mezcla(MC.uniforms.uGx.value, cs.gx, 1 - Math.exp(-real * 5));
    portal.material.uniforms.uV.value = mezcla(portal.material.uniforms.uV.value, cf.portal ? 1 : 0, k * .6); portal.visible = portal.material.uniforms.uV.value > .01;
    clan = mezcla(clan, clanD, k * .45); U.uClan.value = clan;

    if (mundo.visible) {
    // tiempo que hace
    const uc = cielo.material.uniforms; uc.uV.value = mezcla(uc.uV.value, cfg.clima === 'despejado' ? 0 : 1, k); if (cfg.clima !== 'despejado') uc.uN.value = cfg.clima === 'nieve' ? 1 : 0; cielo.visible = mundo.visible && uc.uV.value > .01; nubes.material.opacity = .9 * nv; nubes.visible = mundo.visible && nv > .02;
    DN.forEach(([x, y, z, a, b, c], i) => planta(nubes, i, x + Math.sin(T * .12 + (i < 9 ? 0 : 2)) * 1.6, y, z, a, b, c)); nubes.instanceMatrix.needsUpdate = true;
    nubes.material.color.copy(luzA.cielo).lerp(C.set('#ffffff'), .7);
    if (cascada.count) for (let i = 0; i < NC; i++) { const [x, z] = bocas[i % bocas.length], f = (T * (.42 + azar(i, 2) * .1) + azar(i, 5)) % 1, s = 1 - f * .75; planta(cascada, i, x + dat.lx * (.55 + f * 1.1) + (azar(i, 7) - .5) * .7, -f * f * 11 - .1, z + dat.lz * (.55 + f * 1.1) + (azar(i, 9) - .5) * .7, s, s * 1.2, s); } cascada.instanceMatrix.needsUpdate = true;

    // gente
    let n = 0;
    for (const g of gente) {
      if (!g.on) continue;
      if (g.p >= 1) {
        g.x = g.tx; g.z = g.tz; if ((g.pausa -= dt) <= 0) {
          let obj = null, md = 1e9; for (const o of O) if (o && o.on && o.quieta) { const d = Math.hypot(o.x - g.x, o.z - g.z); if (d < md) { md = d; obj = o; } }
          let mejor = null, mv = 1e9; const yo = anda(g.x, g.z) ?? 0;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
            const X1 = g.x + a, Z1 = g.z + b, h = anda(X1, Z1); if (h === null || Math.abs(h - yo) > 1) continue; if (g.bando && Math.sign(X1 - Z1 * .35 || g.bando) !== g.bando) continue;
            const v = obj ? Math.hypot(obj.x - X1, obj.z - Z1) + Math.random() * .4 : Math.random() + (X1 === g.px && Z1 === g.pz ? 1 : 0) - (a * Math.sin(g.giro) + b * Math.cos(g.giro)) * .35; if (v < mv) { mv = v; mejor = [X1, Z1]; }
          }
          if (mejor) { g.px = g.x; g.pz = g.z; [g.tx, g.tz] = mejor; g.p = 0; g.y0 = yo; g.y1 = anda(...mejor); g.rapido = !!obj; } g.pausa = obj ? 0 : Math.random() < .25 ? Math.random() * 2.4 : 0;
        }
      } else g.p = Math.min(1, g.p + dt * g.vel * (g.rapido ? 2.2 : 1) / Math.hypot(g.tx - g.px || .001, g.tz - g.pz || .001));
      const p = Math.min(1, g.p), x = mezcla(g.px, g.tx, p), z = mezcla(g.pz, g.tz, p), sub = (g.y1 ?? g.y) !== (g.y0 ?? g.y); if (g.p < 1) { g.x = x; g.z = z; const w = Math.atan2(g.tx - g.px, g.tz - g.pz); let dw = w - g.giro; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); g.giro += dw * Math.min(1, dt * 10); }
      const base = g.p < 1 ? mezcla(g.y0, g.y1, suave(Math.min(1, p * 1.3))) + Math.sin(p * Math.PI) * (sub ? .45 : .1) : (g.y1 ?? g.y); g.y = base; const y = base + .5, bam = g.p < 1 ? Math.sin(T * 14 + n) * .12 : 0;
      planta(piernas, n, x, y + .24, z, .4, .48, .3, g.giro, bam); planta(cuerpo, n, x, y + .76, z, .52, .58, .32, g.giro); planta(cabeza, n, x, y + 1.29, z, .5, .5, .5, g.giro, bam * .3); planta(marca, n, x, y + 2 + Math.sin(T * 3 + n) * .07, z, .2, .2, .2, T * 2 + n); n++;
    }
    for (const m of [cuerpo, cabeza, piernas]) { m.count = n; m.instanceMatrix.needsUpdate = true; } marca.count = clan > .25 ? n : 0; marca.instanceMatrix.needsUpdate = true;

    // monedas
    if (O.length) {
      let q = 0; for (let i = 0; i < O.length; i++) {
        const o = O[i]; if (!o || !o.on) continue; const h = dat.alt.get(Math.round(o.x) + ',' + Math.round(o.z)), s = h === undefined ? -30 : h + .72;
        if (!o.quieta) { o.vy -= 24 * dt; o.y += o.vy * dt; if (o.y < s) { o.y = s; if (o.vy < -3) o.vy *= -.36; else o.quieta = T; } if (o.y < -14) o.on = false; }
        else { o.y = s + .08 + Math.sin(T * 3 + i) * .08; for (const g of gente) if (g.on && T - o.quieta > .3 && Math.hypot(g.x - o.x, g.z - o.z) < .8) { o.on = false; for (let e = 0; e < 3; e++) chispa(o.x, o.y + .4, o.z, (Math.random() - .5) * 2, 3, (Math.random() - .5) * 2, .4, '#ffe27a', .1); avisos.moneda && avisos.moneda(); break; } if (T - o.quieta > 14) o.on = false; }
        if (o.on) planta(oro, q++, o.x, o.y, o.z, .4, .4, .12, T * 3 + o.r);
      } oro.count = q; oro.instanceMatrix.needsUpdate = true;
    } else oro.count = 0;
    if (chispas.visible || X.some((p) => p.v > 0)) { let nx = 0; for (const p of X) if (p.v > 0) { p.v -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 1.4; p.vz *= 1 - dt * 1.4; } for (let i = 0; i < NX; i++) { const p = X[i], s = p.v > 0 ? p.tam * Math.min(1, p.v / p.V * 1.8) : 0; nx += s > 0; planta(chispas, i, p.x || 0, p.y || 0, p.z || 0, s, s, s); } chispas.visible = nx > 0; if (nx) chispas.instanceMatrix.needsUpdate = true; }
    } else { cielo.visible = nubes.visible = false; }

    // camara
    vGiro *= Math.exp(-dt * 4); giroD += vGiro * dt * 2; giro = mezcla(giro, giroD, 1 - Math.exp(-dt * 9));
    mundo.position.y = quieto ? 0 : Math.sin(T * .7) * .22;
    // viaje de los bloques
    if (m < 1) m = Math.min(1, m + real / dura); const e = suave(m); posa();
    mundo.visible = destino === 'isla' && m >= 1; banda.visible = !mundo.visible; V.uM.value = m; for (let i = 0; i < 5; i++) luces[i].visible = mundo.visible && (NIVEL[nivel].luz || !i);
    banda.position.y = mundo.position.y; banda.rotation.set(mezcla(rot0.x, rot1.x, e), mezcla(rot0.y, rot1.y, e), mezcla(rot0.z, rot1.z, e));
    if (destino !== 'isla' && !api.agarrado) { giroD = Math.atan2(Math.sin(giroD), Math.cos(giroD)); if (Math.abs(giro - giroD) > 3.2) giro = giroD; giroD *= Math.exp(-dt * 1.6); }
    // luz: los trabajos llevan luz blanca y su color por detras, sea la hora que sea en la isla
    const kc = quieto || cam0.az === undefined ? 1 : 1 - Math.exp(-real * 5.4), esIsla = destino === 'isla'; bl = mezcla(bl, esIsla ? 0 : .9, kc);
    cLuz.lerp(plano.luz && !esIsla ? C.set(plano.luz) : luzA.contra, kc); iLuz = mezcla(iLuz, esIsla ? luzA.contraI : 3.4, kc); contra.color.copy(cLuz); contra.intensity = iLuz;
    hemi.color.lerp(C.set('#cfd4ff'), bl); hemi.groundColor.lerp(C.set('#3a3550'), bl); hemi.intensity = mezcla(hemi.intensity, 1.7, bl); sol.color.lerp(C.set('#ffffff'), bl); sol.intensity = mezcla(sol.intensity, 2.2, bl); sol.position.lerp(P.set(-12, 20, 24), bl);
    // camara: siempre va directa a su plano, venga de donde venga
    const w = lienzo.clientWidth, h = lienzo.clientHeight, cr = esIsla ? mezcla(1, dat.R / 10.85, .85) : 1, tg = Math.tan(cam.fov * Math.PI / 360) * 2, meta1 = { az: plano.az || 0, el: plano.el || 0, ty: plano.ty || 0, d: h / (plano.px / cr * tg), x: plano.x || 0, y: plano.y || 0, nube: plano.nube ? 1 : 0 };
    for (const q in meta1) cam0[q] = mezcla(cam0[q] ?? (q === 'd' ? meta1.d * 1.2 : meta1[q]), meta1[q], kc); nv = cam0.nube;
    const az = cam0.az + giro + (quieto ? 0 : Math.sin(T * .16) * .1) + rx * .08 + desliza * .22, el = cam0.el + ry * .04, ty = cam0.ty, D = cam0.d * (1 + .1 * Math.sin(e * Math.PI));
    cam.position.set(Math.sin(az) * Math.cos(el) * D, ty + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); cam.lookAt(0, ty, 0);
    cam.setViewOffset(w, h, -cam0.x, -cam0.y + desliza * h * .1, w, h);
    // el raton aparta los bloques por donde pasa, en cualquier figura
    const u = RAYO.uR.value, f = quieto || !hayRaton ? 0 : 1;
    if (f && u.w < .01) xr = rx, yr = ry;
    xr = mezcla(xr, rx, 1 - Math.exp(-real * 16)); yr = mezcla(yr, ry, 1 - Math.exp(-real * 16)); u.w = mezcla(u.w, f * (esIsla ? .62 : 1), 1 - Math.exp(-real * 7));
    if (u.w > .002) {
      const o = esIsla && mundo.visible ? mundo : banda, g = cual(destino).radio || (esIsla ? 3.6 : 4.4), d = RAYO.uD.value;
      cam.updateMatrixWorld(); o.updateMatrixWorld(); P.set(xr, -yr, .5).unproject(cam).sub(cam.position).normalize(); S.copy(P).multiplyScalar(-cam.position.dot(P)).add(cam.position);
      o.worldToLocal(S); P.transformDirection(IM.copy(o.matrixWorld).invert()); u.set(S.x, S.y, S.z, u.w); d.set(P.x, P.y, P.z, g);
    }
    if (sol.castShadow && ++cuadro % NIVEL[nivel].som === 0) r3.shadowMap.needsUpdate = true;
    if (tibia === 1 && !activo) {
      tibia = 2; const a = mundo.visible, b = banda.visible; mundo.visible = true; banda.visible = false; luces.forEach((l, i) => { l.visible = NIVEL[nivel].luz || !i; });
      r3.setScissorTest(true); r3.setScissor(0, 0, 2, 2); r3.shadowMap.needsUpdate = sol.castShadow; r3.render(esc, cam); r3.setScissorTest(false);
      mundo.visible = a; banda.visible = b; luces.forEach((l) => { l.visible = false; }); r3.shadowMap.needsUpdate = sol.castShadow;
    }
    r3.render(esc, cam);
    // si de verdad va justo se baja un punto. Se mira la mediana para que un tiron suelto no cuente
    if (activo && salta1 > 8) lentas.push(hueco); else salta1 = activo ? salta1 + 1 : 0;
    if (lentas.length >= 40) {
      const md = lentas.sort((a, b) => a - b)[20]; lentas = [];
      if (md > 23 && nivel < 3 && revisado < 4) { revisado++; if (cuesta() > 9) baja(nivel + 1); }
    }
  }
  async function baja(n) { listo = false; ponNivel(n); alBajar?.(n); await prepara(); listo = true; parado = true; salta1 = 0; viva(1.5); }
  // arranque: se prepara, se mide y se empieza a dibujar
  async function arranca() {
    ponNivel(movil ? 1 : 0); api.mide(); await prepara();
    cuesta(); let ms = cuesta(); if (ms < 20) ms = Math.min(ms, cuesta());
    const n = ms > 34 ? 3 : ms > 15 ? 2 : ms > 8 || movil ? 1 : 0;
    if (n !== nivel) { ponNivel(n); await prepara(); }
    api.coste = Math.round(ms * 10) / 10; listo = true; ant = ahoraMismo(); viva(5); alBajar?.(nivel);
  }
  // si la grafica se cae, no se cae la pagina: se espera a que vuelva
  lienzo.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); visible = false; });
  lienzo.addEventListener('webglcontextrestored', () => { visible = true; baja(Math.max(nivel, 1)); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) viva(2); });
  const obs = new ResizeObserver(() => { if (listo && (lienzo.clientWidth !== ancho || lienzo.clientHeight !== alto)) api.mide(); }); obs.observe(lienzo); api.arranca = arranca;
  return api;
}

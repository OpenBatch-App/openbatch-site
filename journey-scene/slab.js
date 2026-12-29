/* The slab in the forms, and the tools that work it. The surface is worked out in the graphics card from one number, the time:
   placed, struck off, bled, floated, edged, broomed. Each tool leaves its own surface behind it.
   Noise comes from webgl-noise (vendor/). It is a drawing of how the steps look, not a measurement of any surface. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
import noise from './vendor/webgl-noise.js';
const { group, box, cyl, bar, mesh, M, clamp, smooth, mix } = K;
export const W = 3.7, D = 2.3, TOP = .62;
const FLOATS = 5, BROOMS = 4, m = (color, roughness = .6, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });

const LAND = `
uniform float uScreed,uBleed,uEdge,uDry; uniform vec2 uFloat,uBroom;
const vec2 HALF=vec2(${(W / 2).toFixed(3)},${(D / 2).toFixed(3)});
float sweep(float at,float x){return 1.-smoothstep(at-.03,at+.03,x);}
/* strokes run front to back, one strip after another */
float strokes(vec2 f,float n,vec2 p){float s=(p.x+HALF.x)/(2.*HALF.x)*n,k=floor(s),z=(HALF.y-p.y)/(2.*HALF.y);return k<f.x?1.:k>f.x?0.:1.-smoothstep(f.y-.02,f.y+.02,z);}
float lumps(vec2 p,float fine){float a=snoise(p*1.25),b=snoise(p*3.1+7.),c=.5+.5*snoise(p*7.5+3.+.25*b),d=.5+.5*snoise(p*17.+a);return .05*a+.03*b+.034*c*c+.009*d*d*fine-.012;}
float land(vec2 p,float fine,out float gone){
 float s=sweep(uScreed,p.x),fl=strokes(uFloat,${FLOATS}.,p),br=strokes(uBroom,${BROOMS}.,p);
 float raw=0.,broomed=0.;if(s<.999)raw=lumps(p,fine)+.03;float struck=0.;if(fl<.999)struck=.0022*snoise(vec2(p.x*9.,p.y*.8))+.0011*(.5+.5*snoise(p*19.))*fine;
 float w=2.*HALF.x/${FLOATS}.,u=abs(fract((p.x+HALF.x)/w)-.5)*2.;
 float floated=.0045*smoothstep(.93,1.,u)+.0012*snoise(vec2(p.x*3.,p.y*2.));
 if(br>.001)broomed=(.0042*snoise(vec2(p.x*34.+.12*snoise(p*1.5),p.y*.16))+.0018*snoise(vec2(p.x*66.,p.y*.3)))*fine;
 float h=mix(raw,struck,s);h=mix(h,floated,fl);
 float e=HALF.y-p.y,edge=sweep(uEdge,p.x),band=edge*(1.-smoothstep(.13,.15,e));
 h=mix(h,h+broomed*(1.-band),br);
 h-=edge*(.05*pow(1.-clamp(e/.06,0.,1.),2.)+.006*(1.-smoothstep(.0,.03,abs(e-.15))));
 gone=s;return h;}
`;

/* wood grain for the forms */
function grain() { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#C99C64'; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 90; i++) { g.strokeStyle = i % 3 ? 'rgba(116,76,36,.22)' : 'rgba(246,214,164,.3)'; g.lineWidth = K.rr(.6, 2.4); const y = K.rr(0, 128), a = K.rr(1, 5), f = K.rr(.003, .012); g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + a * Math.sin(x * f + i)); g.stroke() }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t }

export function slab() {
  const g = group(), u = { uScreed: { value: -9 }, uBleed: { value: 0 }, uFloat: { value: new T.Vector2(-1, 0) }, uEdge: { value: -9 }, uBroom: { value: new T.Vector2(-1, 0) }, uDry: { value: 0 } };
  const mat = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .5, clearcoat: 1, clearcoatRoughness: .12 });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vP;\n${noise}\n${LAND}`).replace('#include <begin_vertex>', 'float gg;vP=position.xz;vec3 transformed=position;transformed.y+=land(vP,0.,gg);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vP;float wet,damp;uniform mat3 normalMatrix;\n${noise}\n${LAND}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 float g0;float aa=1.-smoothstep(.28,.95,max(fwidth(vP.x),fwidth(vP.y))*34.);float h0=land(vP,aa,g0);
 float br0=strokes(uBroom,${BROOMS}.,vP),pool=smoothstep(-.35,.5,snoise(vP*1.1+4.)+.5*snoise(vP*2.7));
 damp=clamp(uBleed*pool,0.,1.)*g0*(1.-strokes(uFloat,${FLOATS}.,vP));wet=damp;
 vec3 wetC=vec3(.225,.245,.235),dryC=vec3(.43,.45,.43);
 float tone=.5+.5*snoise(vP*2.2)*.5+.12*snoise(vP*47.)*aa;
 vec3 base=mix(wetC,dryC,clamp(.25+.3*g0*(1.-damp)+.45*br0+uDry*.25,0.,1.))*(.9+.2*tone);
 base*=mix(1.,.55+.55*smoothstep(-.06,.09,h0),1.-g0);base*=1.+br0*22.*(h0)*step(.12,HALF.y-vP.y);
 diffuseColor.rgb=base;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.5,.5,g0),.92,br0);roughnessFactor=mix(roughnessFactor,.12,damp);')
      .replace('#include <normal_fragment_maps>', `float q;vec2 ee=vec2(max(.004,fwidth(vP.x)*.75),0.);float hx=land(vP+ee.xy,aa,q),hz=land(vP+ee.yx,aa,q);
 float soft=mix(.62,1.,g0);vec3 nn=normalize(vec3(-(hx-h0)/ee.x*soft,1.,-(hz-h0)/ee.x*soft));nn=mix(nn,vec3(0.,1.,0.),damp*.93);normal=normalize(normalMatrix*nn);`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal=normal;').replace('#include <clearcoat_normal_fragment_maps>', '')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat=mix(mix(.28,.1,g0),0.,br0)*(1.-uDry);material.clearcoat=mix(material.clearcoat,1.,damp);') };
  const top = mesh(new T.PlaneGeometry(W, D, 220, 136).rotateX(-Math.PI / 2), mat, 0, TOP, 0); top.castShadow = false;
  const body = box(W, TOP - .04, D, m('#8D9691', .8), 0, (TOP - .04) / 2, 0, .01);
  const wood = m('#fff', .72, 0, { map: grain() }), wood2 = M.wood2, H = TOP + .015, F = .1;
  g.add(top, body, box(W + F * 2, H, F, wood, 0, H / 2, D / 2 + F / 2, .012), box(W + F * 2, H, F, wood, 0, H / 2, -D / 2 - F / 2, .012), box(F, H, D, wood, -W / 2 - F / 2, H / 2, 0, .012), box(F, H, D, wood, W / 2 + F / 2, H / 2, 0, .012));
  /* the stakes stop level with the top of the forms: nothing may stand above the plane the screed slides on */
  for (const x of [-1.45, -.05, 1.35]) g.add(box(.12, H, .07, wood2, x, H / 2, D / 2 + F + .035, .012));

  /* tools: no people, so nothing here says who did the work or how they held it. Handles fade out above the slab */
  const pole = (from, to, r) => { const a = new T.Vector3(...from), d = new T.Vector3(...to).sub(a), o = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 20, 1, true), new T.ShaderMaterial({ transparent: true, vertexShader: 'varying float y;varying vec3 n;void main(){y=uv.y;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;varying vec3 n;void main(){float l=.42+.6*max(0.,dot(n,normalize(vec3(-.5,.6,.65))));gl_FragColor=vec4(pow(vec3(.62,.66,.65)*l,vec3(.4545)),1.-smoothstep(.35,.95,y));}' })); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o };
  const steel = m('#C9D1CE', .28, .85), mag = m('#D8DCD8', .36, .6);
  /* the bar's underside is at H, so it rests on the front and back forms */
  const screed = group(box(.13, .24, D + .75, wood, 0, H - TOP + .12, 0, .012));
  const fl = group(box(.74, .035, .3, mag, 0, .03, 0, .015), box(.6, .05, .06, mag, 0, .065, 0, .02), box(.1, .1, .14, M.dark, 0, .1, 0, .02), pole([0, .12, -.02], [0, 1.5, -2.6], .026));
  const edger = group(box(.36, .02, .2, steel, 0, .02, .0, .008), box(.05, .1, .05, steel, 0, .07, 0, .01), (() => { const h = cyl(.035, .042, .3, M.wood2, 0, .15, 0, 20); h.rotation.z = Math.PI / 2; return h })());
  const bristles = new T.InstancedMesh(new T.CylinderGeometry(.006, .004, .16, 5), m('#2F665C', .8), 260), o = new T.Object3D(); for (let i = 0; i < 260; i++) { o.position.set(K.rr(-.44, .44), .08, K.rr(-.045, .045)); o.rotation.set(K.rr(-.12, .22), 0, K.rr(-.1, .1)); o.updateMatrix(); bristles.setMatrixAt(i, o.matrix) } bristles.castShadow = true;
  const broom = group(box(.92, .07, .13, M.wood, 0, .19, 0, .02), bristles, pole([0, .2, -.02], [0, 1.75, -2.5], .026)); g.add(screed, fl, edger, broom);
  /* show a tool while p runs 0..1, lifting it on and off */
  const use = (tool, p, x, z, y = 0) => { tool.visible = p > 0 && p < 1; if (!tool.visible) return; const k = smooth(clamp(p / .1)) * smooth(clamp((1 - p) / .1)); tool.position.set(x, TOP + y + (1 - k) * .7, z); tool.scale.setScalar(.6 + .4 * k) };
  const strokes = (tool, n, p, v, inset) => { const q = clamp((p - .1) / .8) * n, k = Math.min(n - 1, Math.floor(q)), f = p >= .9 ? 1 : q - k, go = clamp(f / .8), rest = clamp((f - .8) / .2), next = Math.min(n - 1, k + (p < .9 ? smooth(rest) : 0)), z = mix(D / 2 - inset, -D / 2 + inset, rest > 0 && k < n - 1 ? 1 - smooth(rest) : smooth(go));
    use(tool, p, -W / 2 + W / n * (next + .5), z, rest > 0 && k < n - 1 ? .3 * Math.sin(Math.PI * rest) : 0); if (p >= .9) v.set(n, 1); else if (p <= .1) v.set(-1, 0); else v.set(k, rest > 0 ? 1.1 : smooth(go) * 1.04) };
  /* t: 0 placed, 1 struck off, 2 floated, 3 edged, 4 broomed */
  g.set = t => { const p = (a, b) => clamp((t - a) / (b - a)), s = p(.04, .96), sx = (W / 2 + F / 2) * (2 * smooth(clamp((s - .1) / .8)) - 1); u.uScreed.value = s <= 0 ? -9 : s >= 1 ? 9 : sx; use(screed, s, sx, .04 * Math.sin(s * 46) * smooth(clamp((s - .1) / .06)) * smooth(clamp((.9 - s) / .06)));
    u.uBleed.value = smooth(p(.95, 1.2)) * (1 - .35 * smooth(p(1.3, 1.5))); strokes(fl, FLOATS, p(1.36, 1.99), u.uFloat.value, .16);
    const e = p(2.08, 2.98), eu = 2 * smooth(clamp((e - .1) / .8)) - 1, ex = (W / 2 - .185) * eu; u.uEdge.value = e <= 0 ? -9 : e >= 1 ? 9 : (W / 2 + .03) * eu; use(edger, e, ex, D / 2 - .105, -.008);
    strokes(broom, BROOMS, p(3.08, 3.99), u.uBroom.value, .1); u.uDry.value = smooth(p(3.9, 5)) };
  return g }

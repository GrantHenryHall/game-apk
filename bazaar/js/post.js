// Bloom, the soft-focus glow, and the grade. This is where the early 2000s live:
// blacks pushed down into colour, highlights allowed to blow out to cream.
import * as THREE from '../vendor/three.module.min.js';

const VS = `out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const mat = (fs, uniforms, extra = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'in vec2 vUv; out vec4 o;\n' + fs, uniforms, depthTest: false, depthWrite: false, ...extra });

export class Post {
  constructor(renderer) {
    this.r = renderer; this.levels = 6; this.down = []; this.up = [];
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.g = { uExposure: { value: 1 }, uBloom: { value: .5 }, uSoft: { value: .3 }, uShadowTint: { value: new THREE.Color() }, uHiTint: { value: new THREE.Color(1, 1, 1) }, uSat: { value: 1.2 }, uContrast: { value: 1.2 }, uBlack: { value: .02 }, uLeak: { value: new THREE.Vector4(0, 0, 0, 0) }, uLeakPos: { value: new THREE.Vector2(1, 1) }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Color(0, 0, 0) }, uTime: { value: 0 }, uFlash: { value: 0 }, uSepia: { value: 0 } };
    this.mPre = mat(`uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=min(texture(t,vUv+px*vec2(-1,-1)).rgb,14.)+min(texture(t,vUv+px*vec2(1,-1)).rgb,14.)+min(texture(t,vUv+px*vec2(-1,1)).rgb,14.)+min(texture(t,vUv+px*vec2(1,1)).rgb,14.); o=vec4(c*.25,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.mDown = mat(`uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture(t,vUv).rgb*4.; c+=texture(t,vUv+px*vec2(-1,-1)).rgb+texture(t,vUv+px*vec2(1,-1)).rgb+texture(t,vUv+px*vec2(-1,1)).rgb+texture(t,vUv+px*vec2(1,1)).rgb; o=vec4(c/8.,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.mUp = mat(`uniform sampler2D t,a; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); c+=texture(t,vUv+px*vec2(-1,0)).rgb+texture(t,vUv+px*vec2(1,0)).rgb+texture(t,vUv+px*vec2(0,-1)).rgb+texture(t,vUv+px*vec2(0,1)).rgb; c+=2.*(texture(t,vUv+px*vec2(-.5,.5)).rgb+texture(t,vUv+px*vec2(.5,.5)).rgb+texture(t,vUv+px*vec2(.5,-.5)).rgb+texture(t,vUv+px*vec2(-.5,-.5)).rgb); o=vec4(mix(texture(a,vUv).rgb,c/12.,k),1.); }`, { t: { value: null }, a: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .6 } });
    this.mFin = mat(`
uniform sampler2D t,soft,wide; uniform float uExposure,uBloom,uSoft,uSat,uContrast,uBlack,uFade,uTime,uFlash,uSepia; uniform vec3 uShadowTint,uHiTint,uFadeCol; uniform vec4 uLeak; uniform vec2 uLeakPos,uRes;
float L(vec3 c){ return dot(c,vec3(.2627,.678,.0593)); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 c0=vUv-.5; float far=smoothstep(.60,1.02,vUv.y);
  vec3 c=texture(t,vUv).rgb, s=texture(soft,vUv).rgb, w=texture(wide,vUv).rgb;
    vec3 hot=max(s-.80,0.)*.95+max(w-.62,0.)*.8; c+=hot*uBloom;  // blown highlights bleed
  c=mix(c,max(c,s*.92+w*.12),uSoft);                       // diffusion filter over the lens
  c+=uLeak.rgb*uLeak.a*exp(-pow(length((vUv-uLeakPos)*vec2(.8,1.)),2.)*3.2);
  c*=uExposure;
  vec3 x=1.-exp(-c*1.18); x=mix(x,min(c,1.),.30);           // shoulder, then let it clip
  x=pow(max(x,0.),vec3(1./2.2));
  float l=L(x); x=mix(vec3(l),x,uSat);                        // rich
  x=max(x-uBlack,0.)/(1.-uBlack); vec3 k=x*x*(3.-2.*x); x=mix(x,k,uContrast);
  l=clamp(L(x),0.,1.); x+=uShadowTint*(1.-l)*(1.-l)*(1.-l)*.9*smoothstep(0.,.25,l+.10); x*=mix(vec3(1.),uHiTint,smoothstep(.35,.95,l));
  float v=dot(c0*vec2(1.15,1.),c0*vec2(1.15,1.)); x*=mix(vec3(1.),vec3(.80,.80,.84),smoothstep(.16,.55,v)*.6);
  vec2 gp=floor(vUv*uRes/1.5); float tk=floor(uTime*14.); x+=(hash(gp+tk*7.13)+hash(gp*1.7+tk*3.1)-1.)*mix(.050,.026,l);   // a little film grain, fourteen frames a second
  if(uSepia>0.){ float g=L(x); x=mix(x,vec3(g*1.08+.06,g*.9+.03,g*.68),uSepia); }
  x=mix(x,uFadeCol,uFade); x+=uFlash;
  // 16-bit colour: 5 bits red, 6 green, 5 blue, and a 4x4 ordered dither to hide the steps
  ivec2 d=ivec2(gl_FragCoord.xy)&3; int b=((d.x^d.y)&1)*8+(d.y&1)*4+(((d.x^d.y)>>1)&1)*2+((d.y>>1)&1); vec3 q=vec3(31.,63.,31.); x=floor(clamp(x,0.,1.)*q+(float(b)+.5)/16.)/q;
  o=vec4(x,1.); }`, { ...this.g, t: { value: null }, soft: { value: null }, wide: { value: null }, uRes: { value: new THREE.Vector2() } });
  }
  size(w, h, samples = 4) {
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    for (const r of [this.main, ...this.down, ...this.up]) r && r.dispose();
    this.main = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples });
    this.down = []; this.up = []; let W = w, H = h;
    for (let i = 0; i < this.levels; i++) { W = Math.max(2, W >> 1); H = Math.max(2, H >> 1); this.down.push(new THREE.WebGLRenderTarget(W, H, o)); this.up.push(new THREE.WebGLRenderTarget(W, H, o)); }
    this.mFin.uniforms.uRes.value.set(w, h);
  }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  render(out = null) {
    const D = this.down, Up = this.up, n = this.levels; let src = this.main;
    for (let i = 0; i < n; i++) { const m = i ? this.mDown : this.mPre; m.uniforms.t.value = src.texture; m.uniforms.px.value.set((i ? 1 : .5) / src.width, (i ? 1 : .5) / src.height); this.pass(m, D[i]); src = D[i]; }
    let low = D[n - 1];
    for (let i = n - 2; i >= 1; i--) { const u = this.mUp.uniforms; u.t.value = low.texture; u.a.value = D[i].texture; u.px.value.set(1 / low.width, 1 / low.height); u.k.value = i >= 3 ? .62 : .55; this.pass(this.mUp, Up[i]); low = Up[i]; }
    const f = this.mFin.uniforms; f.t.value = this.main.texture; f.soft.value = Up[1].texture; f.wide.value = Up[3].texture; this.pass(this.mFin, out);
  }
}

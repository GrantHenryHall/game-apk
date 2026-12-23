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
    this.g = { uExposure: { value: 1 }, uBloom: { value: .5 }, uSoft: { value: .3 }, uShadowTint: { value: new THREE.Color() }, uHiTint: { value: new THREE.Color(1, 1, 1) }, uSat: { value: 1.2 }, uContrast: { value: 1.2 }, uBlack: { value: .02 }, uLeak: { value: new THREE.Vector4(0, 0, 0, 0) }, uLeakPos: { value: new THREE.Vector2(1, 1) }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Color(0, 0, 0) }, uTime: { value: 0 }, uFlash: { value: 0 }, uSepia: { value: 0 }, uHdr: { value: 0 }, uDark: { value: 0 }, uHeat: { value: 0 }, uVeil: { value: new THREE.Vector4() }, uVeilV: { value: 0 }, uAir: { value: new THREE.Vector2() } };
    this.mPre = mat(`uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=min(texture(t,vUv+px*vec2(-1,-1)).rgb,14.)+min(texture(t,vUv+px*vec2(1,-1)).rgb,14.)+min(texture(t,vUv+px*vec2(-1,1)).rgb,14.)+min(texture(t,vUv+px*vec2(1,1)).rgb,14.); o=vec4(c*.25,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.mDown = mat(`uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture(t,vUv).rgb*4.; c+=texture(t,vUv+px*vec2(-1,-1)).rgb+texture(t,vUv+px*vec2(1,-1)).rgb+texture(t,vUv+px*vec2(-1,1)).rgb+texture(t,vUv+px*vec2(1,1)).rgb; o=vec4(c/8.,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.mUp = mat(`uniform sampler2D t,a; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); c+=texture(t,vUv+px*vec2(-1,0)).rgb+texture(t,vUv+px*vec2(1,0)).rgb+texture(t,vUv+px*vec2(0,-1)).rgb+texture(t,vUv+px*vec2(0,1)).rgb; c+=2.*(texture(t,vUv+px*vec2(-.5,.5)).rgb+texture(t,vUv+px*vec2(.5,.5)).rgb+texture(t,vUv+px*vec2(.5,-.5)).rgb+texture(t,vUv+px*vec2(-.5,-.5)).rgb); o=vec4(mix(texture(a,vUv).rgb,c/12.,k),1.); }`, { t: { value: null }, a: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .6 } });
    this.mFin = mat(`
uniform sampler2D t,soft,wide; uniform float uExposure,uBloom,uSoft,uSat,uContrast,uBlack,uFade,uTime,uFlash,uSepia,uHdr,uDark,uHeat,uVeilV; uniform vec3 uShadowTint,uHiTint,uFadeCol; uniform vec4 uLeak,uVeil; uniform vec2 uLeakPos,uRes,uAir;
float L(vec3 c){ return dot(c,vec3(.2627,.678,.0593)); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 tm(vec2 u){ vec3 c=texture(t,u).rgb; return c/(1.+max(c.r,max(c.g,c.b))); }
vec3 clean(vec2 u){ // smooth the stair-steps the multisampling leaves behind
  vec2 p=1./uRes; vec3 M=tm(u); float a=L(tm(u+vec2(-1,-1)*p)),b=L(tm(u+vec2(1,-1)*p)),c=L(tm(u+vec2(-1,1)*p)),d=L(tm(u+vec2(1,1)*p)),m=L(M); float lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));
  if(hi-lo>max(.022,hi*.07)){ vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float k=1./(min(abs(D.x),abs(D.y))+max((a+b+c+d)*.03,.004)); D=clamp(D*k,-3.,3.)*p; vec3 A=.5*(tm(u+D*(1./3.-.5))+tm(u+D*(2./3.-.5))), B=A*.5+.25*(tm(u-D*.5)+tm(u+D*.5)); float l=L(B); M=(l<lo||l>hi)?A:B; }
  else { vec3 n4=(tm(u+vec2(1,0)*p)+tm(u-vec2(1,0)*p)+tm(u+vec2(0,1)*p)+tm(u-vec2(0,1)*p))*.25; M=max(M+(M-n4)*.35,0.); }
  { float w=L(tm(u+vec2(1.5,0)*p))+L(tm(u-vec2(1.5,0)*p))+L(tm(u+vec2(0,1.5)*p))+L(tm(u-vec2(0,1.5)*p)); float l=L(M),s=clamp((l-w*.25)*.42,-.05,.05); M*=1.+s/max(l,.06); }
  M=min(M,.985); return M/max(1.-max(M.r,max(M.g,M.b)),.02); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
void main(){
  vec2 c0=vUv-.5; float far=smoothstep(.60,1.02,vUv.y); vec2 sv=vUv;
  if(uHeat>0.){ float a=uHeat*(.18+.82*smoothstep(.42,1.,vUv.y)); sv+=vec2(sin(vUv.y*170.-uTime*6.1+sin(vUv.x*23.+uTime*1.7)*2.),sin(vUv.y*96.-uTime*4.3+vUv.x*31.)*.6)*a*vec2(.0026,.0012); }  // air rising off a hot road
  vec3 c=clean(sv), s=texture(soft,vUv).rgb, w=texture(wide,vUv).rgb;
    vec3 hot=max(s-.80,0.)*.95+max(w-.62,0.)*.8; c+=hot*uBloom;  // blown highlights bleed
  c=mix(c,max(c,s*.92+w*.12),uSoft);                       // diffusion filter over the lens
  c+=uLeak.rgb*uLeak.a*exp(-pow(length((vUv-uLeakPos)*vec2(.8,1.)),2.)*3.2);
  float top=(max(c.r,max(c.g,c.b))*.65+L(c)*.35)*.90; c*=uExposure;
  if(uVeil.a>0.){ // what the air is carrying: dust in long torn streaks, or fog in slow heaps
    vec2 p=vec2(c0.x*uRes.x/uRes.y,c0.y); float st=mix(1.,.34,uVeilV); vec2 q=vec2(p.x*st+p.y*.22*uVeilV,p.y*mix(1.,1.9,uVeilV)); float n=vn(q*3.1-uAir*vec2(1.,.16))*.5+vn(q*7.3-uAir*vec2(1.9,.2)+7.)*.3+vn(q*19.-uAir*vec2(3.4,.3)+3.)*.2; float m=smoothstep(.28,.78,n); c=mix(c,uVeil.rgb*(.72+.5*m),clamp(uVeil.a*(.30+1.15*m)*(.72+.5*vUv.y),0.,.92)); }
  vec3 x=1.-exp(-c*1.18); x=mix(x,min(c,1.),.30);           // shoulder, then let it clip
  x=pow(max(x,0.),vec3(1./2.2));
  float l=L(x); x=mix(vec3(l),x,uSat);                        // rich
  float gr=max(0.,x.g-max(x.r,x.b)); x+=vec3(.24,-.10,-.02)*gr; float cy=max(0.,min(x.g,x.b)-x.r); x+=vec3(.16,-.06,-.02)*cy; float rd=max(0.,x.r-max(x.g,x.b)); x+=vec3(-.06,.07,.01)*rd; // vegetable dyes: olive in the green, earth in the red
  x=max(x-uBlack,0.)/(1.-uBlack); vec3 k=x*x*(3.-2.*x); x=mix(x,k,uContrast);
  l=clamp(L(x),0.,1.); x+=uShadowTint*(1.-l)*(1.-l)*(1.-l)*.9*smoothstep(0.,.25,l+.10); x*=mix(vec3(1.),uHiTint,smoothstep(.35,.95,l));
  x*=mix(uHdr>0.?.39:.52,1.,smoothstep(.03,.50,L(x)));       // shade goes properly dark; whatever the sun touches is left alone
  float v=dot(c0*vec2(1.15,1.),c0*vec2(1.15,1.)); x*=mix(vec3(1.),vec3(.80,.80,.84),smoothstep(.16,.55,v)*.6);
  vec2 gp=floor(vUv*uRes/1.5); float tk=floor(uTime*14.); x+=(hash(gp+tk*7.13)+hash(gp*1.7+tk*3.1)-1.)*mix(.030,.014,l);   // a little film grain, fourteen frames a second
  if(uSepia>0.){ float g=L(x); x=mix(x,vec3(g*1.08+.06,g*.9+.03,g*.68),uSepia); }
  x=mix(x,uFadeCol,uFade); x+=uFlash;
  if(uHdr>0.){ x=clamp(x,0.,1.); x=mix(x,x*x*(3.-2.*x),.30); x=pow(x,vec3(1.10)); }   // with room above white, the rest can sit lower
  // 16-bit colour: 5 bits red, 6 green, 5 blue, and a fine dither to hide the steps
  float b=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 q=vec3(31.,63.,31.); x=floor(clamp(x,0.,1.)*q+mix(.5,b,.8))/q;
  // how far above white this point should shine, for screens that can: sun on cloth a little, brass and lamps a lot
  top*=1.+uDark*.8; float up=.10*smoothstep(.70,1.5,top)+.64*pow(smoothstep(1.05,3.2,top),.85)+.26*smoothstep(.10,.9,L(hot)*uBloom)*smoothstep(.6,1.4,top); o=vec4(x,uHdr>0.?1.-.5*clamp(up*(1.-uFade)*(1.-uSepia*.6)+uFlash*.5,0.,1.):1.); }`, { ...this.g, t: { value: null }, soft: { value: null }, wide: { value: null }, uRes: { value: new THREE.Vector2() } });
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

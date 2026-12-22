// The lighting model. One sun, one sky, baked lamplight, a hard little shine on everything,
// and shadows that are allowed to go properly dark.
import * as THREE from '../vendor/three.module.min.js';

export const U = { // shared by reference between every material
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.5, .7, -.4) }, uSunCol: { value: new THREE.Color(1, 1, 1) },
  uSky: { value: new THREE.Color() }, uGnd: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uFogSun: { value: new THREE.Color() },
  uFogDen: { value: .02 }, uRim: { value: new THREE.Color() }, uLampK: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 },
  uSM: { value: new THREE.Matrix4() }, uShadow: { value: null }, uCam: { value: new THREE.Vector3() }, uTex: { value: null },
  uHole: { value: new THREE.Vector3(0, 0, 0) }, uHoleR: { value: new THREE.Vector2(1, 1) }, uWind: { value: 1 }, uHero: { value: new THREE.Vector4(0, 0, 0, 0) },
};
const LAMPCOL = 'vec3(1.0,0.56,0.22)';

export const LIGHT = /* glsl */`
uniform float uTime,uFogDen,uLampK,uNight,uWet; uniform vec3 uSun,uSunCol,uSky,uGnd,uFog,uFogSun,uRim,uCam; uniform mat4 uSM; uniform vec4 uHero;
uniform highp sampler2DShadow uShadow;
float sunShadow(vec3 wp, vec3 N){
  vec3 p=(uSM*vec4(wp+N*.07,1.)).xyz; vec2 e=abs(p.xy-.5)*2.; float edge=max(e.x,e.y); if(edge>1.||p.z>1.) return 1.;
  float r=0.; const float t=1./2048.; p.z-=.0012;
  r+=texture(uShadow,p+vec3(-.7,-1.2,0.)*t)*.25; r+=texture(uShadow,p+vec3(1.2,-.6,0.)*t)*.25; r+=texture(uShadow,p+vec3(.6,1.2,0.)*t)*.25; r+=texture(uShadow,p+vec3(-1.2,.6,0.)*t)*.25;
  return mix(r,1.,smoothstep(.86,1.,edge));
}
float clouds(vec2 p){ p=p*.045+vec2(uTime*.012,uTime*.007); float a=sin(p.x*3.1+sin(p.y*2.3))*sin(p.y*2.7+sin(p.x*1.9+1.)); a+=.5*sin(p.x*6.3+p.y*4.1); return smoothstep(-.9,.25,a); }
// the PS2 trick: a fake horizon reflected in anything shiny
vec3 fakeEnv(vec3 R){ float h=smoothstep(-.12,.10,R.y); vec3 sky=mix(uFog*1.25,uSky*2.2+uSunCol*.10,smoothstep(0.,.8,R.y)); vec3 c=mix(uGnd*.35,sky,h); float s=max(dot(R,uSun),0.); return c+uSunCol*(pow(s,40.)*2.2+pow(s,6.)*.18); }
vec3 shade(vec3 alb, vec3 N, vec3 wp, float ao, float gloss, vec3 lamp, float emis, float sh){
  vec3 V=normalize(uCam-wp); float nl=dot(N,uSun), d=max(nl,0.); sh*=mix(.90,1.,clouds(wp.xz));
  vec3 amb=mix(uGnd,uSky,N.y*.5+.5); float ao2=ao*ao*(1.6-.6*ao);
  vec3 c=alb*(uSunCol*d*sh*mix(.55,1.,ao)+amb*ao2);
  // warm bounce: sunlit ground throws colour back up into the shade
  c+=alb*uSunCol*vec3(1.,.74,.5)*.085*ao*(1.-abs(N.y)*.4);
  vec3 lp=lamp*lamp*4.2*uLampK*${LAMPCOL}; c+=alb*lp;
  vec3 H=normalize(uSun+V); float nh=max(dot(N,H),0.), nv=max(dot(N,V),0.), fr=pow(1.-nv,4.);
  if(gloss>.8){ vec3 R=reflect(-V,N); c=alb*.25*(amb+lp)+fakeEnv(R)*alb*1.55*mix(.35,1.,ao)+pow(nh,60.)*uSunCol*sh*1.4+lp*alb*1.2; }
  else { float e=mix(9.,90.,gloss); c+=uSunCol*sh*pow(nh,e)*gloss*(.35+1.1*gloss)*step(0.,nl+.15); c+=fakeEnv(reflect(-V,N))*fr*gloss*.55*ao; }
  c+=uRim*alb*fr*(.35+.65*N.y*.5+.325)*ao*1.6;
  c+=alb*emis*uNight*vec3(3.4,2.0,.95);
  return c;
}
vec3 fogged(vec3 c, vec3 wp){
  vec3 q=wp-uCam; float d=length(q); q/=d; float f=1.-exp(-pow(max(d-15.,0.)*uFogDen,1.35)); f*=mix(1.,.72,smoothstep(0.,14.,wp.y));
  float s=pow(max(dot(q,uSun),0.),3.); return mix(c,mix(uFog,uFogSun,s),clamp(f,0.,.96));
}
`;
const SWAY = /* glsl */`
uniform float uTime,uWind;
vec3 swayed(vec3 p, float w){ if(w<=0.) return p; float a=uTime*1.7+p.x*.7+p.z*.55; float g=.6+.4*sin(uTime*.31+p.z*.08); vec3 o=vec3(sin(a)*.5+sin(a*2.3+1.)*.25,cos(a*1.3)*.35+sin(p.x*3.+uTime*3.)*.15,sin(a*.8+2.)*.5)*w*.34*g*uWind; return p+o; }
`;
const HOLE = /* glsl */`
uniform vec3 uHole; uniform vec2 uHoleR;
void hole(){ vec2 d=(gl_FragCoord.xy-uHole.xy)/uHoleR; float r=dot(d,d); if(r<1.&&gl_FragCoord.z<uHole.z){ float k=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(k>r*r*.9+.12) discard; } }
`;

export function worldMaterial({ cut = false, move = false, depth = false } = {}) {
  const uniforms = { ...U, uObjLamp: { value: 0 } };
  const vs = SWAY + /* glsl */`
in vec4 aCol,aMat,aLamp; out vec2 vUv; ${depth ? '' : 'out vec3 vN,vP,vLamp; out vec4 vCol; flat out vec3 vMat;'} flat out float vL; uniform float uObjLamp;
void main(){ vec3 p=position;
  #ifdef USE_INSTANCING
  vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); mat3 nm=mat3(modelMatrix*instanceMatrix);
  #else
  vec4 w=modelMatrix*vec4(p,1.); mat3 nm=mat3(modelMatrix);
  #endif
  w.xyz=swayed(w.xyz,aMat.z/255.); vUv=uv; vL=aMat.x;
  ${depth ? '' : 'vN=nm*normal.xyz; vP=w.xyz; vCol=aCol; vLamp=aLamp.rgb+uObjLamp; vMat=aMat.yzw/255.;'}
  gl_Position=projectionMatrix*viewMatrix*w; }`;
  const fs = depth ? /* glsl */`
uniform highp sampler2DArray uTex; in vec2 vUv; flat in float vL; out vec4 o; void main(){ ${cut ? 'if(texture(uTex,vec3(vUv,vL)).a<.45) discard;' : ''} o=vec4(1.); }`
    : LIGHT + (cut ? HOLE : '') + /* glsl */`
uniform highp sampler2DArray uTex; in vec2 vUv; in vec3 vN,vP,vLamp; in vec4 vCol; flat in vec3 vMat; flat in float vL; out vec4 o;
void main(){ ${cut ? 'hole();' : ''} vec4 t=texture(uTex,vec3(vUv,vL)); ${cut ? 'if(t.a<.45) discard;' : ''}
  vec3 tint=vCol.rgb*vCol.rgb; vec3 alb=${cut ? 't.rgb*tint' : 'mix(t.rgb,t.rgb*tint,t.a)'}; vec3 N=normalize(vN); ${cut ? '' : ''}
  float g=vMat.x; g=g>.8?g:max(g,uWet*.42*smoothstep(.2,1.,N.y)); float sh=sunShadow(vP,N);
  vec3 c=shade(alb*mix(1.,.72,uWet*(1.-g)),N,vP,vCol.a,g,vLamp,vMat.z,sh); ${cut ? 'c+=alb*uSunCol*max(dot(-N,uSun),0.)*sh*.55;' : ''}
  o=vec4(fogged(c,vP),1.); }`;
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: vs.replace(/uniform float uTime,uWind;/, 'uniform float uTime,uWind;'), fragmentShader: fs, side: depth && cut ? THREE.DoubleSide : THREE.FrontSide });
  return m;
}

export function groundMaterial(LAY) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: U,
    vertexShader: /* glsl */`in vec4 aCol,aLamp; in float aMix; out vec3 vP,vLamp,vN; out vec4 vCol; out float vMix; void main(){ vP=position; vN=normal; vCol=aCol; vLamp=aLamp.rgb; vMix=aMix; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fragmentShader: LIGHT + /* glsl */`uniform highp sampler2DArray uTex; in vec3 vP,vLamp,vN; in vec4 vCol; in float vMix; out vec4 o;
void main(){ vec2 q=vP.xz; // a gray road that sixty years of carts, feet and monsoons have been over
  float n=texture(uTex,vec3(q*.045,${LAY.earth}.)).g, n2=texture(uTex,vec3(q.yx*.23+.3,${LAY.earth}.)).g, n3=texture(uTex,vec3(q*vec2(.62,.40)+.7,${LAY.earth}.)).g, cxz=3.*sin(q.y*.037+.4)+1.3*sin(q.y*.081+1.)-2.2, u=q.x-cxz, au=abs(u);
  vec3 alb=vec3(.205,.196,.184)*(.74+n*.18+n2*.24+n3*.16);
  float dust=smoothstep(.7,3.3,au+(n-.45)*3.8+(n2-.45)*2.8)*.92; dust=max(dust,smoothstep(.50,.72,n*.62+n2*.42)*.66); vec3 earth=mix(vec3(.300,.215,.140),vec3(.36,.28,.195),n3)*(.80+n2*.40); alb=mix(alb,earth,dust);           // dust drifts in from the edges
  float rut=0.; for(int i=0;i<4;i++){ float o=(i<2?-.95:.95)+(i%2==0?-.62:.62), w=o+sin(q.y*.21+float(i))*.10; rut+=exp(-pow((u-w)*(7.+n2*5.),2.)); } alb*=1.-.30*min(rut,1.)*(.35+n3*1.1); alb=mix(alb,earth*1.05,min(rut,1.)*.22*n);                                                       // where the wheels go
  float st=smoothstep(.62,.80,sin(q.x*1.7+sin(q.y*.9)*1.3+4.)*sin(q.y*.83+cos(q.x*1.1)*1.5)*.5+.5+(n3-.5)*.35); alb*=1.-st*.34;                                                                                                      // old stains: water, oil, tea
  float fleck=step(.985,fract(sin(dot(floor(q*13.),vec2(12.98,78.2)))*43758.5)); alb=mix(alb,vec3(.46,.36,.20),fleck*.55*smoothstep(.8,2.6,au+n));                                                                                   // chaff and straw
  float pud=smoothstep(.60,.74,sin(q.x*.9+sin(q.y*.43)*1.7)*sin(q.y*.37+cos(q.x*.5))*.5+.5+n*.1); float wet=clamp(uWet*(.55+pud*.45),0.,1.); vec3 N=vec3(0.,1.,0.);
  if(uWet>.01){ vec2 c=fract(q*1.6)-.5; vec2 id=floor(q*1.6); float s=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5); float t=fract(uTime*1.3+s); float rr=length(c+vec2(s-.5,fract(s*7.)-.5)*.4); N.xz+=normalize(c+1e-4)*sin((rr-t*.42)*60.)*smoothstep(.06,.0,abs(rr-t*.42))*(1.-t)*.5*uWet; N=normalize(N);}
  float sh=sunShadow(vP,vN); alb*=mix(1.,.55,wet); vec3 c=shade(alb,N,vP,vCol.a,mix(.08,.62,wet),vLamp,0.,sh);
  c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.03,1.,.95),.66*(1.-dust*.9)*(1.-uNight*.55)); // the light may be golden; the road stays gray
  vec3 V=normalize(uCam-vP); vec3 R=reflect(-V,N); vec3 e=fakeEnv(R); float fr=.10+.9*pow(1.-max(dot(N,V),0.),3.); c=mix(c,c*.6+e*vCol.a*.9+vLamp*vLamp*uLampK*vec3(3.,1.5,.5),wet*fr);
  vec2 hd=(vP.xz-uHero.xy); c+=alb*uHero.w*exp(-dot(hd,hd)*.35)*vec3(1.,.72,.42);
  o=vec4(fogged(c,vP),1.); }`,
  });
}

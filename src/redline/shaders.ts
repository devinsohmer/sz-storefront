/* World units are metres, origin at the centre of the shirt's print, y up. The desk and shirt are
   path-traced from two lamp positions; everything made of paper or ink is lit live to match. */

const COMMON = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
const vec2 PAGE = vec2(.512, .6827);
const float INK0 = .30, INK1 = .53;
uniform sampler2D uTear;
uniform float uLamp;
uniform vec4 uHalf[2];     // xy shift, z lift, w turn
uniform float uRip, uCurl, uTurn;
uniform vec2 uPage;
float tearAt(float u){
  float x = clamp(u, 0., 1.) * 255.; int i = int(x);
  return mix(texelFetch(uTear, ivec2(i,0),0).r, texelFetch(uTear, ivec2(min(i+1,255),0),0).r, fract(x));
}
float openAt(float u){ return smoothstep(0., 1., clamp(uRip*1.45 - u*1.05, 0., 1.)); }
vec3 lampPos(int i){ return vec3(i==0 ? -.52 : .52, .404, .46); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
vec2 seat(vec2 l, int h){           // page-local to world
  vec2 piv = vec2(.24, .06);
  return rot(uTurn) * (rot(uHalf[h].w) * (l-piv) + piv + uHalf[h].xy) + uPage;
}
vec2 unseat(vec2 w, int h){
  vec2 piv = vec2(.24, .06);
  return rot(-uHalf[h].w) * (rot(-uTurn) * (w-uPage) - uHalf[h].xy - piv) + piv;
}
`;

export const DESK_VS = `#version 300 es
in vec2 p; uniform vec4 uView; out vec2 w;
void main(){ w = uView.xy + p*uView.zw; gl_Position = vec4(p,0.,1.); }`;

export const DESK_FS = COMMON + `
in vec2 w; out vec4 o;
uniform sampler2D uA, uB; uniform vec4 uFrame;
float curlZ(float d){ float k = max(0., 1.-max(d,0.)/.12); return uCurl*.055*k*k; }
float cover(vec2 s, int h, float blur){
  vec2 l = unseat(s, h); float u = l.x/PAGE.x+.5;
  l.y -= (h==0 ? 1. : -1.) * openAt(u) * .012;
  float v = .5-l.y/PAGE.y, t = tearAt(u);
  float d = min(min(u, 1.-u)*PAGE.x, h==0 ? min(v, t-v)*PAGE.y : min(1.-v, v-t)*PAGE.y);
  return smoothstep(-blur, blur, d);
}
float tearDist(vec2 s, int h){
  vec2 l = unseat(s, h); float u = l.x/PAGE.x+.5, v = .5-l.y/PAGE.y;
  return (h==0 ? tearAt(u)-v : v-tearAt(u)) * PAGE.y;
}
void main(){
  vec2 uv = (w-uFrame.xy)/uFrame.zw; uv.y = 1.-uv.y;
  vec3 a = pow(texture(uA, uv).rgb, vec3(2.2)), b = pow(texture(uB, uv).rgb, vec3(2.2));
  float sa = 0., sb = 0., amb = 0.;
  for (int h=0; h<2; h++){
    float z = uHalf[h].z;
    vec2 la = (lampPos(0).xy-w)/lampPos(0).z, lb = (lampPos(1).xy-w)/lampPos(1).z;
    float za = z + curlZ(tearDist(w+la*z, h)), zb = z + curlZ(tearDist(w+lb*z, h));
    sa = max(sa, cover(w+la*za, h, .0025+za*.22));
    sb = max(sb, cover(w+lb*zb, h, .0025+zb*.22));
    amb = max(amb, cover(w, h, .022));
  }
  vec3 c = a*(1.-uLamp)*(1.-sa*.93) + b*uLamp*(1.-sb*.93);
  c *= 1.-amb*.45;
  vec2 e = smoothstep(vec2(0.), vec2(.10), min(uv, 1.-uv)); c *= e.x*e.y;
  o = vec4(pow(c*1.25, vec3(1./2.2)), 1.);
}`;

export const PAPER_VS = COMMON + `
in vec2 g; uniform vec4 uView; uniform int uSide;
out vec2 uv; out vec3 pos; out float slope;
void main(){
  float dir = uSide==0 ? 1. : -1., u = g.x, t = tearAt(u);
  float v = uSide==0 ? mix(t+.022, 0., g.y) : mix(t-.022, 1., g.y);
  uv = vec2(u, v);
  vec2 l = vec2((u-.5)*PAGE.x, (.5-v)*PAGE.y);
  float s = max(0., dir*(t-v)*PAGE.y), op = openAt(u), k = max(0., 1.-s/.12);
  float z = uCurl*.055*k*k*op;
  slope = dir * uCurl*.055*2./.12*k*op;
  l.y += dir*(op*.012 + uCurl*op*.020*k*k*k);
  vec2 w = seat(l, uSide);
  pos = vec3(w, z+uHalf[uSide].z);
  vec2 q = w / (1.-pos.z*.8);
  gl_Position = vec4((q-uView.xy)/uView.zw, 0., 1.);
}`;

export const PAPER_FS = COMMON + `
in vec2 uv; in vec3 pos; in float slope; out vec4 o;
uniform sampler2D uPrint, uFibre, uInk; uniform float uNow; uniform int uSide;
void main(){
  vec3 fb = texture(uFibre, uv*PAGE/.21).rgb, fc = texture(uFibre, uv.yx*PAGE.yx/.083+.37).rgb;
  float t = tearAt(uv.x), op = openAt(uv.x), torn = step(.002, op);
  float d = (uSide==0 ? t-uv.y : uv.y-t) * PAGE.y;
  float rag = d + torn*((fb.b-.5)*.010 + (fc.b-.5)*.005);
  float aa = max(fwidth(rag), 1e-5);
  float alpha = uSide==1 && torn<.5 ? 1. : smoothstep(-aa, aa, rag);
  vec2 ed = min(uv, 1.-uv)*PAGE + (fc.b-.5)*.0012;
  alpha *= smoothstep(0., fwidth(uv.x)*PAGE.x*1.5, min(ed.x, ed.y));
  if (alpha < .01) discard;

  // surface: tooth, a gentle roll, and two letter folds
  vec3 n = vec3((fb.xy-.5)*.55+(fc.xy-.5)*.28, 1.);
  n.xy += vec2(cos(uv.x*7.+uv.y*3.), sin(uv.y*9.-uv.x*2.))*.035;
  for (int i=0;i<2;i++){ float y = uv.y-(i==0?.262:.745)+(fb.b-.5)*.004; n.y += sign(y)*exp(-abs(y)*38.)*(i==0?-.20:.22); }
  n.y += slope;
  n = normalize(n);

  float cloud = texture(uFibre, uv*PAGE/.9, 3.).b;
  vec3 alb = vec3(.80,.735,.615)*(.93+.22*(cloud-.5)+.10*(fb.b-.5));
  alb *= 1.-.16*smoothstep(.07, 0., min(ed.x, ed.y));

  // press ink
  float pr = 1.-texture(uPrint, uv).r;
  pr *= .985-.12*smoothstep(.55,.9,fc.b);
  alb = mix(alb, vec3(.011,.010,.010), pr);

  // the marker: soaks out along the fibres, pools at its edge, then dries
  float wet = 0.; vec2 ig = vec2(0.);
  if (uv.y > INK0 && uv.y < INK1){
    vec2 iu = vec2(uv.x, (uv.y-INK0)/(INK1-INK0));
    vec4 k = texture(uInk, iu); float f = k.r, age = max(0., uNow-(1.-k.g)*40.);
    float soak = 1.-exp(-age*1.3);
    float bristle = texture(uFibre, vec2(uv.x*.35, uv.y*5.)).b-.5;
    float e = f + (fb.b-.5)*(.04+.20*soak) + (fc.b-.5)*(.05+.09*soak) + bristle*.07;
    float thr = mix(.56,.47,soak), cov = smoothstep(thr-.035, thr+.045, e);
    float rim = cov*(1.-smoothstep(thr+.04, thr+.20, e));
    vec3 ink = vec3(.98,.150,.004);
    vec3 dyed = mix(alb*vec3(1.10,.215,.010), ink, .50) * (1.-.30*rim) * (.93+.25*(fb.b-.5));
    float skip = smoothstep(.02,.30, bristle+fc.b-.5)*(1.-soak*.6)*.22;
    alb = mix(alb, dyed, cov*(1.-skip));
    wet = cov*exp(-age*.75);
    vec2 px = 1./vec2(textureSize(uInk,0));
    ig = vec2(texture(uInk, iu+vec2(px.x*2.,0.)).r-texture(uInk, iu-vec2(px.x*2.,0.)).r,
              texture(uInk, iu-vec2(0.,px.y*2.)).r-texture(uInk, iu+vec2(0.,px.y*2.)).r);
  }

  // torn edge: the sheet splits and shows its white core
  float bw = torn*smoothstep(.0,.16,op)*(uSide==0 ? .0085 : .0045)*(.35+1.3*texture(uFibre, vec2(uv.x*.55, uSide==0?.2:.7), 2.).b*texture(uFibre, vec2(uv.x*2.3,.4)).b*2.);
  float core = 1.-smoothstep(bw*.75, bw*1.1+1e-5, d+(fc.b-.5)*.004);
  core *= torn;
  alb = mix(alb, vec3(.93,.90,.84)*(.80+.5*(fc.b-.3)), core);
  wet *= 1.-core;
  n = normalize(n + vec3((fc.xy-.5)*1.1, 0.)*core);

  vec3 c = alb*vec3(.030,.036,.048);
  vec3 wn = normalize(vec3(n.xy*.9 - ig*3.4, 1.));
  for (int i=0;i<2;i++){
    vec3 L = lampPos(i)-pos; float r2 = dot(L,L); L /= sqrt(r2);
    float w = i==0 ? 1.-uLamp : uLamp;
    float dl = max(dot(n,L),0.)*.74/r2;
    vec3 H = normalize(L+vec3(0.,0.,1.));
    float sp = pow(max(dot(wn,H),0.), 60.)*.55*wet/r2;
    c += w*(alb*dl + sp)*vec3(1.,.86,.69);
  }
  c *= mix(1., .80, smoothstep(0.,.5,abs(slope))*step(slope,0.));
  float lum = dot(c, vec3(.3,.6,.1))*1.5; c *= (1.-exp(-lum))/max(lum,1e-4)*1.5; c = min(c, 1.);
  o = vec4(pow(c, vec3(1./2.2)), 1.)*alpha;
}`;

export const INK_VS = `#version 300 es
in vec2 p; uniform vec4 uSeg; uniform float uR; uniform vec2 uBand; out vec2 q;
void main(){ vec2 lo = min(uSeg.xy,uSeg.zw)-uR, hi = max(uSeg.xy,uSeg.zw)+uR;
  q = mix(lo, hi, p*.5+.5);
  gl_Position = vec4(q.x/.512*2.-1., ((q.y/.6827-uBand.x)/(uBand.y-uBand.x))*2.-1., 0., 1.); }`;
export const INK_FS = `#version 300 es
precision highp float; in vec2 q; uniform vec4 uSeg; uniform float uR, uBorn; out vec4 o;
// distance is measured in the nib's own shape, so joined strokes don't show their joints
const mat2 NIB = mat2(2.1,0.,.7,1.);
void main(){ vec2 b = NIB*(uSeg.zw-uSeg.xy), d = NIB*(q-uSeg.xy);
  vec2 k = d-b*clamp(dot(d,b)/max(dot(b,b),1e-9),0.,1.);
  float f = 1.-length(k)/uR; if (f<=0.) discard; o = vec4(f, 1.-uBorn, 0., 1.); }`;

export const PEN_VS = `#version 300 es
in vec2 p; uniform vec4 uView, uPen; uniform float uSpin; out vec2 uv;
void main(){ uv = p*.5+.5; vec2 l = (uv-vec2(.1484,.7836))*vec2(1.,-1.)*uPen.z;
  float c=cos(uSpin), s=sin(uSpin); l = mat2(c,s,-s,c)*l;
  gl_Position = vec4((uPen.xy+l-uView.xy)/uView.zw,0.,1.); }`;
export const PEN_FS = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D uTex; uniform float uShade, uAlpha; out vec4 o;
void main(){ if (uShade>.5){ float far = distance(uv, vec2(.148,.784));
    o = vec4(0.,0.,0., textureLod(uTex, uv, 2.+far*4.).a*.62*uAlpha*(1.-far*.55)); }
  else { vec4 t = texture(uTex, uv); o = vec4(t.rgb*t.a, t.a)*uAlpha; } }`;

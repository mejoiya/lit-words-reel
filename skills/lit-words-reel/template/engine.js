/* engine.js: a small WebGL2 renderer for flat and bent pictures in a room with a real camera: lens blur, motion blur and LIGHT.
   Every picture can emit light (em: [r,g,b]). Light is drawn into its own buffer, so a letter behind the speaker is hidden by the speaker, a letter out of focus
   gives soft light, and the glow falls on everything around it.
   It knows nothing about the film. y up, +z towards the lens, painter order. Items are authored in screen pixels at a camera pose. */
window.E3 = (() => {
const W = 1080, H = 1920, FOC = 1400, FPS = 30;
const cv = document.getElementById('c'), G = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
G.getExtension('EXT_color_buffer_float'); G.getExtension('OES_texture_float_linear'); const AN = G.getExtension('EXT_texture_filter_anisotropic');
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, fr = n => n / FPS, D2R = Math.PI / 180;
const prog = (t, a, d) => cl((t - a) / d), rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const E = { out: u => 1 - (1 - u) ** 4, out3: u => 1 - (1 - u) ** 3, in: u => u ** 3.2, in2: u => u * u, io: u => u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2, sm: u => u * u * (3 - 2 * u), glide: u => { const s = u * u / (u + .04) * 1.04; return 1 - (1 - s) ** 2.2; }, cam: u => { const x = u ** .8; return x * x * (3 - 2 * x); }, lin: u => u, back: u => { const c = 1.6; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; } };

/* ---------- vectors and frames ---------- */
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
// frame {o,x,y,n}; sub() moves then turns inside the parent's own axes (degrees)
function sub(M, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1 }) {
  let X = M.x, Y = M.y, N = M.n; const o = add(add(add(M.o, X, x), Y, y), N, z);
  if (rx) { const c = Math.cos(rx * D2R), q = Math.sin(rx * D2R);[Y, N] = [add(mul(Y, c), N, q), add(mul(N, c), Y, -q)]; }
  if (ry) { const c = Math.cos(ry * D2R), q = Math.sin(ry * D2R);[X, N] = [add(mul(X, c), N, -q), add(mul(N, c), X, q)]; }
  if (rz) { const c = Math.cos(rz * D2R), q = Math.sin(rz * D2R);[X, Y] = [add(mul(X, c), Y, q), add(mul(Y, c), X, -q)]; }
  return { o, x: mul(X, s * sx), y: mul(Y, s * sy), n: mul(N, s) };
}
/* pose: target x,y,z, distance d, yaw/pitch/roll in degrees, foc = distance in focus, ap = lens radius */
const P = (fx, fy, d, o) => Object.assign({ x: (540 - fx) * d / FOC, y: (fy - 960) * d / FOC, z: 0, d, yaw: 0, pitch: 0, roll: 0, ap: 11 }, o);
const eye = p => { const a = p.yaw * D2R, b = p.pitch * D2R, r = p.roll * D2R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const n = [sa * cb, sb, ca * cb]; let x = [ca, 0, -sa], y = [-sa * sb, cb, -ca * sb]; const c = Math.cos(r), s = Math.sin(r);[x, y] = [add(mul(x, c), y, s), add(mul(y, c), x, -s)];
  return { o: add([p.x, p.y, p.z], n, p.d), x, y, n, foc: p.foc || p.d, ap: p.ap }; };
// frame of something seen at screen px (sx,sy), dz units nearer than the pose's target, facing that pose
const place = (p, sx, sy, dz) => { const e = eye(p), w = p.d - dz, k = w / FOC; return { o: add(add(add(e.o, e.n, -w), e.x, (sx - 540) * k), e.y, (960 - sy) * k), x: mul(e.x, k), y: mul(e.y, k), n: mul(e.n, k) }; };

/* ---------- textures ---------- */
const flt = (t, wrap) => { G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, wrap); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, wrap); if (AN) G.texParameterf(G.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
function tex(src, wrap = G.CLAMP_TO_EDGE, old) { const t = old || { t: G.createTexture() }; G.activeTexture(G.TEXTURE0); G.bindTexture(G.TEXTURE_2D, t.t); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(src instanceof ImageBitmap)); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA8, G.RGBA, G.UNSIGNED_BYTE, src); G.generateMipmap(G.TEXTURE_2D); if (!old) flt(t, wrap); t.w = src.width; t.h = src.height; return t; }

const RES = 1.5;

/* ---------- programs ---------- */
const VS = `#version 300 es
precision highp float; layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec3 uO,uX,uY,uN; uniform vec4 uR,uUV; uniform float uExt,uPad,uNS,uMir,uTY,uGX,uGW,uSl,uBend; uniform vec4 uWave; uniform vec3 uEye;
out vec2 v; out float vw,vi,vs,vth,vf; out vec3 vp;
void main(){ vec2 p=mix(uR.xy-uPad,uR.zw+uPad,a); vec2 q=(p-uR.xy)/(uR.zw-uR.xy); v=vec2(q.x,1.-q.y); vi=uNS<1.5?1.:float(gl_InstanceID)/(uNS-1.);
 vec3 w=uO+uX*p.x+uY*p.y-uN*uExt*(1.-vi); vth=0.; vec3 nn=normalize(uN); if(uBend!=0.){ float th=p.x/uBend; vth=th; nn=normalize(uN)*cos(th)+normalize(uX)*sin(th); w=uO+uX*uBend*sin(th)+uY*p.y-uN*uBend*(1.-cos(th)); } if(uWave.x!=0.){ float s=q.x*uWave.y-uWave.z; w+=uN*sin(s)*uWave.x+uY*cos(s*.8)*uWave.w; }
 vf=dot(nn,normalize(uEye-w)); vp=w; if(uMir>.5) w.y=2.*uTY-w.y; vs=(uGX+p.x)/uGW+uSl*(p.y-uR.y)/(uR.w-uR.y); gl_Position=uVP*vec4(w,1.); vw=gl_Position.w; }`;
const FS = `#version 300 es
precision highp float; in vec2 v; in float vw,vi,vs,vth,vf; in vec3 vp; uniform vec4 uPap; layout(location=0) out vec4 o; layout(location=1) out vec4 oL; uniform vec3 uEm; uniform float uDef; uniform sampler2D uT; uniform vec4 uUV,uTint; uniform vec3 uS0,uS1; uniform float uA,uFoc,uAp,uBl,uSc,uMir,uTY,uClip,uSeed,uWipe,uWrap,uAdd,uSat,uPrint; uniform vec4 uSh,uRim,uLit; uniform vec3 uMul,uKey; uniform vec2 uRd;
float hash(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
vec4 smp(vec2 q,float l){ if(uWrap<.5&&(q.x<0.||q.y<0.||q.x>1.||q.y>1.)) return vec4(0.); return textureLod(uT,mix(uUV.xy,uUV.zw,q),l); }
void main(){ if((uMir>.5||uClip>.5)&&vp.y<uTY) discard; if(vs>uWipe) discard;
 float r=min(${FOC}.*uAp*abs(1./vw-1./uFoc)+uBl*${FOC}./vw+uDef,150.)*uSc; vec2 dx=dFdx(v),dy=dFdy(v),sz=vec2(textureSize(uT,0))*(uUV.zw-uUV.xy); float tp=max(length(dx*sz),length(dy*sz)); vec4 c;
 if(r<.75) c=smp(v,log2(max(tp,1.))); else { float l=log2(max(tp*max(1.,r*.42),1.)),an=6.2832*fract(hash(gl_FragCoord.xy)+uSeed); c=vec4(0.); const int N=22; for(int i=0;i<N;i++){ float f=sqrt((float(i)+.5)/float(N))*r,b=float(i)*2.39996+an; c+=smp(v+dx*cos(b)*f+dy*sin(b)*f,l); } c/=float(N); }
 if(vi<.999) c.rgb=mix(uS0,uS1,vi*vi)*c.a; else { c.rgb=mix(c.rgb,uTint.rgb*c.a,uTint.a); if(uSh.z>0.){ float d=(vs-uSh.x)/uSh.y; vec3 hu=uSh.w>0.?clamp(.5+.6*cos(6.2832*(d*.32+vec3(0.,.33,.67))),0.,1.):vec3(1.,.98,.92); c.rgb+=(hu*c.a-c.rgb)*uSh.z*exp(-d*d); } }
 if(uSat<1.){ float Y=dot(c.rgb,vec3(.3,.59,.11)); c.rgb=mix(vec3(Y),c.rgb,uSat); }
 if(uPrint>0.){ vec2 g=mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy*.62; float th=.5+.25*(cos(g.x)+cos(g.y)); float Yp=pow(clamp(dot(c.rgb,vec3(.3,.59,.11))/max(c.a,.01),0.,1.),.75); float hd=smoothstep(-.22,.22,Yp-th*.92+.02); c.rgb*=mix(1.,.42+1.0*hd,uPrint); c.rgb=min(c.rgb,vec3(c.a)); }
 if(uPap.x>0.){ if(vf<0.){ float Yb=dot(c.rgb,vec3(.3,.6,.1)); c.rgb=mix(vec3(.93,.92,.90)*c.a,vec3(Yb),.10)*.80; } float f2=abs(vf); c.rgb*=mix(1.,.52+.56*smoothstep(.0,.95,f2),uPap.x); float s=(vth-uPap.y)/uPap.z; c.rgb+=c.a*uPap.w*exp(-s*s)*.30; c.rgb*=1.-.16*uPap.x*exp(-pow((vth-uPap.y-uPap.z*2.4)/(uPap.z*1.3),2.)); c.rgb=min(c.rgb,vec3(c.a)); }
 if(uLit.x>0.&&c.a>.004){ vec3 u=pow(clamp(c.rgb/c.a,0.,1.),vec3(uLit.x)); float sx=smoothstep(.22,.62,v.x); u*=mix(vec3(uLit.y),uKey*uLit.z,sx)*mix(1.,uLit.w,smoothstep(.55,1.,v.y)); c.rgb=min(u,vec3(1.))*c.a; }
 c.rgb*=uMul; if(uRim.a>0.){ float l=log2(max(tp,1.))+1.; vec2 px=1./vec2(textureSize(uT,0)); float e0=0.,e1=0.; for(int i=1;i<=4;i++){ vec2 q=v+uRd*px*float(i)*4.*vec2(1.,1.); e0+=textureLod(uT,mix(uUV.xy,uUV.zw,q),l+.5).a; e1+=textureLod(uT,mix(uUV.xy,uUV.zw,v-uRd*px*float(i)*3.),l+.5).a; } float e=clamp(1.-e0/4.,0.,1.),h=clamp(1.-e1/4.,0.,1.); float Y=dot(c.rgb,vec3(.3,.6,.1)); c.rgb+=uRim.rgb*uRim.a*(.55*e+.12*h)*(.10*c.a+1.1*Y)/(1.+r*.12); c.rgb=min(c.rgb,vec3(c.a)); }
 float vis=uA*smoothstep(35.,120.,vw); oL=vec4(uEm*c.a*c.a,c.a)*vis; o=c*vis; o.a*=1.-uAdd; oL.a*=1.-uAdd; }`;
const QV = `#version 300 es
layout(location=0) in vec2 a; out vec2 v; void main(){ v=a; gl_Position=vec4(a*2.-1.,0.,1.); }`;
const ACF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform float uK; void main(){ o=vec4(pow(texture(uT,v).rgb,vec3(2.2))*uK,1.); }`;
const LCF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform float uK; void main(){ o=vec4(texture(uT,v).rgb*uK,1.); }`;
const BLF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform float uL; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-14;i<=14;i++){ float x=float(i)/4.2, g=exp(-.5*x*x)*(1.-x*x/11.2); c+=textureLod(uT,v+uD*float(i),uL).rgb*g; w+=g; } o=vec4(c/w,1.); }`;
/* FIN: picture + light. uGl = strength of the three halos (tight, wide, room), uAmb = how much the room itself is lit by them.
   uBar = letterbox height 0..1 of half the frame, uInk = black blots eating the picture, uFl = white flash */
const FIN = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT,uL0,uL1,uL2; uniform float uFr,uVg,uBar,uInk,uFl,uAmb,uGn; uniform vec3 uGl,uHalo; uniform vec4 uBall;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uFr*3.17)*43758.5453); } float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
void main(){ vec3 c=textureLod(uT,v,0.).rgb, a=textureLod(uL0,v,0.).rgb, b=textureLod(uL1,v,0.).rgb, d=textureLod(uL2,v,0.).rgb;
 vec2 q=(v-vec2(.5,.56))*vec2(1.,1.78); c*=1.-uVg*smoothstep(.40,1.20,length(q));
 c*=1.+uAmb*d; vec3 hl=a*uGl.x*mix(vec3(1.),uHalo,.55)+b*uGl.y*uHalo+d*uGl.z*uHalo; c=c+hl*(1.-.92*sqrt(clamp(c,0.,1.)));
 if(uBar>0.){ float e=min(v.y,1.-v.y)*2.-uBar, px=e*960.; float in_=smoothstep(-1.,1.,px); vec3 rim=vec3(.30,.17,.035)*exp(min(px,0.)/34.)*.35; c=mix(rim*(1.-in_),c,in_); }
 if(uInk>0.){ float f=0.; for(int i=0;i<26;i++){ float k=float(i); vec2 p=vec2(hs(vec2(k,1.)),hs(vec2(k,2.)))*vec2(1.1,1.95)-vec2(.05,.08); float t0=hs(vec2(k,3.))*.55, r=max(0.,uInk-t0)*(.35+.65*hs(vec2(k,4.)))*.62; vec2 e=v*vec2(1.,1.778)-p; f+=r*r/(dot(e,e)+.0009); } c*=1.-smoothstep(.30,1.6,f); c*=1.-smoothstep(.62,1.,uInk); }
 if(uBall.w>0.){ vec2 p=vec2(gl_FragCoord.x,1920.-gl_FragCoord.y)-uBall.xy; p.y/=uBall.w; float d2=length(p); c=mix(c,vec3(.98,.95,.90),1.-smoothstep(uBall.z-1.5,uBall.z+1.5,d2)); float e2=max(d2-uBall.z,0.); c+=uHalo*(.42*exp(-e2/9.)+.10*exp(-e2/34.))*step(uBall.z,d2); }
 c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,vec3(1.),uFl); c=min(c,vec3(1.,.982,.952)); c+=(h(floor(gl_FragCoord.xy/1.5))-.5)*uGn; o=vec4(c,1.); }`;
function prg(vs, fs) { const p = G.createProgram(); for (const [k, s] of [[G.VERTEX_SHADER, vs], [G.FRAGMENT_SHADER, fs]]) { const q = G.createShader(k); G.shaderSource(q, s); G.compileShader(q); if (!G.getShaderParameter(q, G.COMPILE_STATUS)) throw new Error(G.getShaderInfoLog(q)); G.attachShader(p, q); } G.linkProgram(p); if (!G.getProgramParameter(p, G.LINK_STATUS)) throw new Error(G.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < G.getProgramParameter(p, G.ACTIVE_UNIFORMS); i++) { const n = G.getActiveUniform(p, i).name; u[n] = G.getUniformLocation(p, n); } return { p, u }; }
const QP = prg(VS, FS), AP = prg(QV, ACF), FP = prg(QV, FIN), LP = prg(QV, LCF), BP = prg(QV, BLF);
const NG = 48, vb = G.createBuffer(), va = G.createVertexArray(); { const a = []; for (let i = 0; i <= NG; i++) a.push(i / NG, 0, i / NG, 1); G.bindVertexArray(va); G.bindBuffer(G.ARRAY_BUFFER, vb); G.bufferData(G.ARRAY_BUFFER, new Float32Array(a), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 2, G.FLOAT, false, 0, 0); }
const fbo = (w, h, f, mip) => { const t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); G.texStorage2D(G.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, mip ? G.LINEAR_MIPMAP_LINEAR : G.LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE); const b = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, b); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, t, 0); return { t, b, w, h }; };
const SCN = fbo(W, H, G.RGBA8), LGT = fbo(W, H, G.RGBA16F), ACC = fbo(W, H, G.RGBA16F, true), LAC = fbo(W, H, G.RGBA16F, true);
const BL = [2, 4, 8].map(k => [fbo(W / k, H / k, G.RGBA16F), fbo(W / k, H / k, G.RGBA16F)]);     // three halos, each blurred at its own resolution
G.bindFramebuffer(G.FRAMEBUFFER, SCN.b); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT1, G.TEXTURE_2D, LGT.t, 0); G.drawBuffers([G.COLOR_ATTACHMENT0, G.COLOR_ATTACHMENT1]);
const white = tex((() => { const c = mkc(8, 8), q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 8, 8); return c; })());

/* ---------- drawing ---------- */
let C = null, VPm = null, pass = { mir: 0, seed: 0, ty: -400, def: 0 };
function setCam(e) { C = e; const a = 2 * FOC / W, b = 2 * FOC / H, n = 20, f = 9000, A = -(f + n) / (f - n), B = -2 * f * n / (f - n), t = [-dot(e.x, e.o), -dot(e.y, e.o), -dot(e.n, e.o)]; const r = i => [a * e.x[i], b * e.y[i], A * e.n[i], -e.n[i]]; VPm = new Float32Array([...r(0), ...r(1), ...r(2), a * t[0], b * t[1], A * t[2] + B, -t[2]]); }
const vd = p => dot(add(C.o, p, -1), C.n);           // distance in front of the lens
function q3(c) {                                      // draw one textured quad (optionally a stack of slices = thickness)
  const u = QP.u, z = vd(c.f.o); if (z < -400) return; const L = Math.hypot(...c.f.x) || 1e-6, zz = Math.max(z, 60);
  const coc = Math.min(FOC * C.ap * Math.abs(1 / zz - 1 / C.foc) + (c.bl || 0) * FOC / zz + pass.def, 150), pad = c.wrap ? 0 : coc * zz / FOC / L * 1.15;
  G.activeTexture(G.TEXTURE0); G.bindTexture(G.TEXTURE_2D, c.t.t); G.uniform3fv(u.uO, c.f.o); G.uniform3fv(u.uX, c.f.x); G.uniform3fv(u.uY, c.f.y); G.uniform3fv(u.uN, c.f.n);
  G.uniform4fv(u.uR, c.r); G.uniform4fv(u.uUV, c.uv || [0, 0, 1, 1]); const ns = c.ext ? (c.ns || 14) : 1; G.uniform1f(u.uExt, c.ext || 0); G.uniform1f(u.uNS, ns); G.uniform1f(u.uPad, pad); G.uniform1f(u.uBl, c.bl || 0);
  G.uniform4fv(u.uTint, c.tint || [0, 0, 0, 0]); G.uniform3fv(u.uS0, c.s0 || [.36, .17, 0]); G.uniform3fv(u.uS1, c.s1 || [1, .86, .55]); G.uniform1f(u.uA, c.a ?? 1); G.uniform4fv(u.uSh, c.sh || [0, 1, 0, 0]); G.uniform1f(u.uGX, c.gx || 0); G.uniform1f(u.uGW, c.gw || (c.r[2] - c.r[0])); G.uniform1f(u.uWipe, c.wipe ?? 9); G.uniform4fv(u.uWave, c.wave || [0, 0, 0, 0]); G.uniform1f(u.uClip, c.clip ? 1 : 0); G.uniform1f(u.uWrap, c.wrap ? 1 : 0); G.uniform1f(u.uAdd, c.add || 0); G.uniform3fv(u.uMul, c.mul || [1, 1, 1]); G.uniform4fv(u.uRim, c.rim || [0, 0, 0, 0]); G.uniform2fv(u.uRd, c.rd || [1, -.6]); G.uniform1f(u.uSat, c.sat ?? 1); G.uniform1f(u.uPrint, c.print || 0); G.uniform1f(u.uSl, c.sl ?? .22); G.uniform1f(u.uBend, c.bend || 0); G.uniform4fv(u.uLit, c.lit || [0, 1, 1, 1]); G.uniform3fv(u.uKey, c.key || [1, 1, 1]); G.uniform3fv(u.uEm, c.em || [0, 0, 0]); G.uniform1f(u.uDef, pass.def); G.uniform4fv(u.uPap, c.pap || [0, 0, 1, 0]); G.uniform3fv(u.uEye, C.o);
  G.drawArraysInstanced(G.TRIANGLE_STRIP, 0, 2 * (NG + 1), ns);
}
function world(groups, cam, T0, mir) {               // groups: [{k: depth key, d: [cmds]}] already sorted far -> near
  G.useProgram(QP.p); const u = QP.u; G.uniformMatrix4fv(u.uVP, false, VPm); G.uniform1f(u.uFoc, C.foc); G.uniform1f(u.uAp, C.ap); G.uniform1f(u.uMir, mir ? 1 : 0); G.uniform1f(u.uTY, pass.ty); G.uniform1f(u.uSc, mir ? .25 : 1); G.uniform1f(u.uSeed, pass.seed); G.uniform1i(u.uT, 0);
  for (const g of groups) for (const c of g.d) q3(c);
}
const blit = (p, src, set) => { G.useProgram(p.p); G.activeTexture(G.TEXTURE0); G.bindTexture(G.TEXTURE_2D, src); G.uniform1i(p.u.uT, 0); set(p.u); G.drawArrays(G.TRIANGLE_STRIP, 0, 2 * (NG + 1)); };
const tgt = (f, w, h) => { G.bindFramebuffer(G.FRAMEBUFFER, f ? f.b : null); G.viewport(0, 0, f ? f.w : w, f ? f.h : h); };
/* samples: [{cam, cmds, def}] averaged in linear light = the shutter. def = extra lens blur in px (the focus pull at cuts).
   fx: { vg, bar, ink, ball: [x, y, radius, stretch], fl, glow: [tight, wide, room], halo: [r,g,b], amb, grain } */
const GLOW = [.46, .12, .022], HALO = [1, .66, .26];
function frame(samples, fx, fno) {
  G.bindVertexArray(va); G.disable(G.DEPTH_TEST); pass.ty = -1e5; const n = samples.length; G.clearColor(0, 0, 0, 1); for (const f of [ACC, LAC]) { tgt(f); G.clear(G.COLOR_BUFFER_BIT); } G.enable(G.BLEND);
  for (let i = 0; i < n; i++) { const s = samples[i]; setCam(eye(s.cam)); pass.seed = i * .618; pass.def = s.def || 0; const d = s.cmds(); G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA); tgt(SCN); G.clear(G.COLOR_BUFFER_BIT); world([{ d }], null, 0, false); G.blendFunc(G.ONE, G.ONE); tgt(ACC); blit(AP, SCN.t, u => G.uniform1f(u.uK, 1 / n)); tgt(LAC); blit(LP, LGT.t, u => G.uniform1f(u.uK, 1 / n)); }
  G.disable(G.BLEND); G.bindTexture(G.TEXTURE_2D, LAC.t); G.generateMipmap(G.TEXTURE_2D);
  BL.forEach(([a, b], i) => { const st = [1, 1.35, 2.1][i], lod = i + 1; tgt(a); blit(BP, LAC.t, u => { G.uniform2f(u.uD, st / a.w, 0); G.uniform1f(u.uL, lod); }); tgt(b); blit(BP, a.t, u => { G.uniform2f(u.uD, 0, st / a.h); G.uniform1f(u.uL, 0); }); });
  tgt(null, W, H); BL.forEach((b, i) => { G.activeTexture(G.TEXTURE1 + i); G.bindTexture(G.TEXTURE_2D, b[1].t); });
  blit(FP, ACC.t, u => { G.uniform1f(u.uFr, fno % 97); G.uniform1i(u.uL0, 1); G.uniform1i(u.uL1, 2); G.uniform1i(u.uL2, 3); G.uniform1f(u.uVg, fx.vg ?? .34); G.uniform1f(u.uBar, fx.bar || 0); G.uniform1f(u.uInk, fx.ink || 0); G.uniform1f(u.uFl, fx.fl || 0); G.uniform1f(u.uAmb, fx.amb ?? 2.2); G.uniform1f(u.uGn, fx.grain ?? .022); G.uniform4fv(u.uBall, fx.ball || [0, 0, 0, 0]); G.uniform3fv(u.uGl, fx.glow || GLOW); G.uniform3fv(u.uHalo, fx.halo || HALO); }); G.finish();
}
return { cv, W, H, FOC, FPS, G, mkc, cl, lerp, fr, prog, rnd, E, add, dot, mul, sub, P, eye, place, tex, white, vd, frame, RES, cam: () => C, D2R };
})();

/* Конверт из четырёх клапанов: бумага сгибается, у неё есть изнанка, свет и тень. */
function makeEnvelope(cv,imgs,o){
  const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return null;
  const VS=`attribute vec3 p;attribute vec3 n;attribute vec3 uv;uniform float cam,D;uniform vec4 fit;uniform float shp;uniform vec3 L;varying vec3 vp,vn,vt;varying vec2 vs;
void main(){vec2 q=p.xy-L.xy/L.z*p.z;vs=q;vp=p;vn=n;vt=uv;vec3 a=shp>.5?vec3(q,0.):p;float w=1./cam-a.z/D;gl_Position=vec4(a.xy*fit.xy+fit.zw*w,0.,w);}`;
  const FS=`precision highp float;uniform sampler2D tex,sh;uniform float mode,cam,D,sr,sk;uniform vec4 fit;uniform vec3 L,back,l1,l2;varying vec3 vp,vn,vt;varying vec2 vs;
float shadow(){vec2 c=(vs*fit.xy*cam+fit.zw)*.5+.5;float s=0.,k=0.;for(int i=0;i<28;i++){float f=float(i),r=sqrt((f+.5)/28.),a=f*2.39996;vec2 d=vec2(cos(a),sin(a))*r*sr*fit.xy*cam*.5;s+=texture2D(sh,c+d).a;k+=1.;}return s/k;}
void main(){if(mode<.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 float s=shadow()*sk;if(mode<1.5){gl_FragColor=vec4(0.,0.,0.,s);return;}
 vec3 n=normalize(vn),e=normalize(vec3(0.,0.,D/cam)-vp);float f=dot(n,e)<0.?-1.:1.;n*=f;float d=max(dot(n,L),0.)/L.z;vec4 t=texture2D(tex,vt.xy);vec3 c;float a=1.;
 if(mode>2.5){a=t.a;c=t.rgb/max(a,.001)*(f>0.?(.45+.55*min(d,1.35)):.35);}
 else if(f>0.)c=t.rgb*(.30+.70*min(d,1.3));
 else{vec3 h=normalize(L+e);float sp=pow(max(dot(n,h),0.),18.);float w=.5+.5*sin(vt.x*7.+vt.y*9.+n.x*5.+n.y*6.);vec3 li=mix(l1,l2,w*.55+.25)*(.46+.50*min(d,1.05))+l2*sp*.10;vec3 pa=back*(.35+.65*min(d,1.2));float m=smoothstep(.020,.0225,vt.z);float g=smoothstep(.0165,.018,vt.z)*(1.-smoothstep(.0225,.024,vt.z));c=mix(pa,li,m)*(1.-.35*g);}
 gl_FragColor=vec4(c*(1.-s),1.)*a;}`;
  const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
  const P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  const U={};for(const k of['cam','D','fit','shp','L','tex','sh','mode','sr','sk','back','l1','l2'])U[k]=gl.getUniformLocation(P,k);
  const T=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const tx={};for(const k in imgs)if(imgs[k])tx[k]=T(imgs[k]);
  const FW=256,FH=480,ft=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,FW,FH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const L=(()=>{const v=[-.42,.62,.86],m=Math.hypot(...v);return v.map(x=>x/m)})(),D=2.7;
  const lerp=(k,x)=>{let i=1;while(i<k.length-1&&x>k[i][0])i++;const[a,b]=k[i-1],[c,d]=k[i];return b+(d-b)*Math.min(1,Math.max(0,(x-a)/(c-a)))};
  const sym=(k)=>({lo:s=>50-100*lerp(k,s),hi:s=>50+100*lerp(k,s),max:k[k.length-1][0],kn:k.map(q=>q[0])});
  const F=[
   {t:'fl',ax:0,sg:1,lo:s=>lerp([[0,4.5],[3,9],[46,95],[48,98],[48.6,100]],s),hi:s=>lerp([[0,184.1],[3,179],[46,105],[48,102],[48.6,100]],s),max:48.6,kn:[0,3,46,48,48.6],o:s=>s},
   {t:'fr',ax:0,sg:-1,lo:s=>lerp([[0,4.5],[3,9],[46,95],[48,98],[48.6,100]],s),hi:s=>lerp([[0,184.1],[3,179],[46,105],[48,102],[48.6,100]],s),max:48.6,kn:[0,3,46,48,48.6],o:s=>100-s},
   {t:'fd',ax:1,sg:1,...sym([[0,.5],[37.4,.5],[89.2,.06],[91.4,.03],[92,0]]),o:s=>188-s},
   {t:'fu',ax:1,sg:-1,...sym([[0,.5],[37.9,.5],[98.6,.06],[101.4,.03],[102.3,0]]),o:s=>s}];
  const M=12;for(const f of F){const r=[...f.kn];for(let i=1;i<44;i++)r.push(f.max*i/44);f.r=[...new Set(r.map(x=>+x.toFixed(3)))].sort((a,b)=>a-b);f.n=f.r.length;f.v=new Float32Array(f.n*(M+1)*9);f.b=gl.createBuffer();const ix=[];for(let i=0;i<f.n-1;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j;ix.push(a,a+1,a+M+1,a+1,a+M+2,a+M+1)}f.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);f.c=ix.length}
  const quad=(v,b)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW)},qb=gl.createBuffer(),sb=gl.createBuffer(),qi=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,qi);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,1,3,2]),gl.STATIC_DRAW);
  const at=['p','n','uv'].map(k=>gl.getAttribLocation(P,k));at.forEach(a=>gl.enableVertexAttribArray(a));const bind=(b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);at.forEach((a,k)=>gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,k*12))};
  const ez=t=>{t=Math.min(1,Math.max(0,t));return t<.5?4*t*t*t*.9+t*t*.2:1-(4*(1-t)**3*.9+(1-t)**2*.2)};
  let A=1.88,fit=[2,1,0,0];
  const lay=(c)=>{const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}A=c.h/c.w;fit=[2*c.w/w,2*c.w/h,((c.x+c.w/2)/w)*2-1,1-((c.y+c.h/2)/h)*2]};
  // k — фаза раскрытия клапана 0..1
  const shape=(f,k)=>{const TH=2.90,lag=.20,un=f.ax?A/188:.01;let d=0,z=0,ps=0,pt=0;f.zm=0;f.fr=[];
    for(let i=0;i<f.n;i++){const s=f.r[i],g=s/f.max;let th=TH*ez(k*(1+lag)-lag*(1-g));if(i){const m=(th+pt)/2,ds=(s-ps)*un;d+=Math.cos(m)*ds;z+=Math.sin(m)*ds}ps=s;pt=th;f.zm=Math.max(f.zm,z);const c=Math.cos(th),n=Math.sin(th);f.fr.push([s,d,z,c,n]);
      const lo=f.lo(s),hi=f.hi(s);for(let j=0;j<=M;j++){const q=lo+(hi-lo)*j/M,e=Math.min(q-lo,hi-q),o=(i*(M+1)+j)*9,v=f.v;
        if(f.ax){v[o]=q/100-.5;v[o+1]=f.sg<0?A/2-d:-A/2+d;v[o+2]=z;v[o+3]=0;v[o+4]=f.sg<0?n:-n;v[o+5]=c;v[o+6]=q/100;v[o+7]=f.o(s)/188;v[o+8]=Math.min(e*.0081,(f.max-s)*un)}
        else{v[o]=f.sg>0?-.5+d:.5-d;v[o+1]=A/2-q/188*A;v[o+2]=z;v[o+3]=f.sg>0?-n:n;v[o+4]=0;v[o+5]=c;v[o+6]=f.o(s)/100;v[o+7]=q/188;v[o+8]=Math.min(e*A/188*.46,(f.max-s)*un)}}}
    gl.bindBuffer(gl.ARRAY_BUFFER,f.b);gl.bufferData(gl.ARRAY_BUFFER,f.v,gl.DYNAMIC_DRAW)};
  const hv=o.l1,draw=(ks,cam)=>{F.forEach((f,i)=>shape(f,ks[i]));gl.useProgram(P);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(U.cam,cam);gl.uniform1f(U.D,D);gl.uniform4fv(U.fit,fit);gl.uniform3fv(U.L,L);gl.uniform3fv(U.back,o.back);gl.uniform3fv(U.l1,o.l1);gl.uniform3fv(U.l2,o.l2);gl.uniform1i(U.tex,0);gl.uniform1i(U.sh,1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    const cast=from=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx.fu);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,FW,FH);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.mode,0);gl.uniform1f(U.shp,1);let zm=0;for(let i=from;i<4;i++){bind(F[i].b,F[i].ib);gl.drawElements(gl.TRIANGLES,F[i].c,gl.UNSIGNED_SHORT,0);zm=Math.max(zm,F[i].zm)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.bindTexture(gl.TEXTURE_2D,ft);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(U.shp,0);gl.uniform1f(U.sr,.016+.085*Math.min(1,zm));gl.uniform1f(U.sk,(from==4?0:.62)*(1-.45*Math.min(1,zm)))};
    cast(0);gl.uniform1f(U.mode,1);const a=A/2;quad(new Float32Array([-.5,a,0,0,0,1,0,0,0,.5,a,0,0,0,1,1,0,0,-.5,-a,0,0,0,1,0,1,0,.5,-a,0,0,0,1,1,1,0]),qb);bind(qb,qi);gl.bindTexture(gl.TEXTURE_2D,tx.fu);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);
    const seal=()=>{const f=F[3],s0=98.7;let i=f.fr.findIndex(r=>r[0]>=s0);const[,d,z,c,n]=f.fr[i],h=.18,y=A/2-d,b=.006,v=[];for(const[u,w]of[[-1,1],[1,1],[-1,-1],[1,-1]])v.push(u*h,y+w*h*c+n*b,z-w*h*n+c*b,0,n,c,(u+1)/2,(1-w)/2,1);quad(new Float32Array(v),sb);bind(sb,qi);gl.uniform1f(U.mode,3);gl.uniform1f(U.sk,0);gl.bindTexture(gl.TEXTURE_2D,tx.seal);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);return 0};
    const sf=()=>{const f=F[3],r=f.fr[f.fr.findIndex(q=>q[0]>=98.7)];return r[4]*(0-(A/2-r[1]))+r[3]*(D/cam-r[2])>0};
    F.forEach((f,i)=>{if(i==3&&tx.seal&&!sf())seal();if(i<3)cast(i+1);else gl.uniform1f(U.sk,0);gl.uniform1f(U.mode,2);bind(f.b,f.ib);gl.bindTexture(gl.TEXTURE_2D,tx[f.t]);gl.drawElements(gl.TRIANGLES,f.c,gl.UNSIGNED_SHORT,0);if(i==3&&tx.seal&&sf())seal()})};
  return{lay,draw,free(){const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}};
}
// расписание: камера чуть отходит, клапаны раскрываются по очереди, камера возвращается к приглашению
const ENV_DUR=2550,envTimes=t=>{const e=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(x*(6*x-15)+10)},r=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));return{ks:[r(900,1800),r(1020,1920),r(560,1560),r(120,1240)],cam:1-.20*e(r(0,820))+(1/.95-.80)*e(r(1450,2550))}};

// Água: cor sólida; por cima só as faixas escuras (transparentes) e os traços brancos da pintura, em movimento.
const Agua=(()=>{
  const c=document.getElementById('agua'),nada={pintar(){},gota(){}};
  const g=c.getContext('webgl2',{alpha:false,antialias:false});
  if(!g)return nada; // sem WebGL: fica a pintura parada do CSS
  const VS=`#version 300 es
  in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const FS=`#version 300 es
  precision highp float;
  uniform sampler2D azul,branco;uniform vec2 tela;uniform float t,esc,dpr;uniform vec4 gota[8];out vec4 cor;
  void main(){
    vec2 q=vec2(gl_FragCoord.x,tela.y*dpr-gl_FragCoord.y)/dpr;
    for(int i=0;i<8;i++){vec4 o=gota[i];if(o.w<=0.)continue;vec2 d=(q-o.xy)*vec2(1.,2.1);float r=length(d),a=o.z*62.;
      float k=exp(-pow((r-a)/24.,2.))*o.w*max(0.,1.-o.z/2.2);q+=d/max(r,1.)*k*13.*vec2(1.,.5)*sin((r-a)/9.);}
    vec2 u=q/esc+vec2(330.,38.);
    // a marola: sobe e desce enquanto anda para o lado, com força diferente em cada altura
    float s=sin(u.x/190.-t*1.15+u.y/260.),s2=sin(u.x/83.+u.y/120.-t*1.9),s3=sin(u.y/150.+t*.7);
    vec2 w=vec2(s3*16.+s2*4.,s*19.+s2*5.);
    vec2 ua=u+w*1.18+vec2(-t*27.+s*5.,s2*3.),ub=u+w*1.18+vec2(-t*27.+s*5.,s2*3.);
    vec2 tam=vec2(1730.,1200.);
    vec3 pin=texture(azul,ua/tam,1.2).rgb;
    float escuro=1.-smoothstep(.235,.305,dot(pin,vec3(.3,.6,.1)));
    vec3 a=mix(vec3(.094,.518,.839),vec3(.012,.247,.514),escuro*.05); // cor sólida #1884D6 + faixa escura
    // brancos: a força passa por eles e engrossa ou afina o traço
    float f=sin(ub.x/140.-t*1.5+ub.y/90.)*.5+sin(ub.x/57.+t*1.1-ub.y/70.)*.5;
    float d=(texture(branco,ub/tam).r*255.-128.)/10.+f*1.9-.2;
    
    float l=smoothstep(-.6,.6,d*esc*min(dpr,1.5));
    cor=vec4(mix(a,vec3(.97,.99,1.),l*.22),1.);
  }`;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw g.getShaderInfoLog(o);return o};
  let U,tex,ok=0;
  function iniciar(){
    const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    U={};for(const n of['azul','branco','tela','t','esc','dpr','gota'])U[n]=g.getUniformLocation(p,n);
    ok=0;['agua','espuma'].forEach((n,i)=>{const m=new Image();m.onload=()=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,m);
      g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.MIRRORED_REPEAT);
      g.uniform1i(i?U.branco:U.azul,i);ok++};m.src='img/'+n+'.webp?v=11'})}
  try{iniciar()}catch(e){console.warn(e);c.hidden=true;return nada}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=0;c.style.opacity=0});
  c.addEventListener('webglcontextrestored',()=>{try{iniciar()}catch{}});
  let gotas=[];
  return{
    gota(x,y,f=1){gotas.push({x,y,f,t:performance.now()});if(gotas.length>8)gotas.shift()},
    pintar(t,W,H,DPR){
      if(ok<2||!W||!H)return;const d=Math.min(DPR,1.75),w=Math.round(W*d),h=Math.round(H*d);
      if(c.width!==w||c.height!==h){c.width=w;c.height=h}
      g.viewport(0,0,w,h);g.uniform2f(U.tela,W,h/d);g.uniform1f(U.t,t/1000);g.uniform1f(U.dpr,d);g.uniform1f(U.esc,Math.max(H/1450,Math.min(1.25,W/1500)));
      const n=performance.now(),v=[];gotas=gotas.filter(o=>n-o.t<2200);for(let i=0;i<8;i++){const o=gotas[i];o?v.push(o.x,o.y,(n-o.t)/1000,o.f):v.push(0,0,0,0)}g.uniform4fv(U.gota,v);
      g.drawArrays(g.TRIANGLES,0,3);c.style.opacity=1}};
})();

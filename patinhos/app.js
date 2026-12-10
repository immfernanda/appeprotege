// Endereço do App da Web (Apps Script). Vazio = modo de teste neste aparelho.
const API=location.hostname==='localhost'&&new URLSearchParams(location.search).has('patos')?'':'https://script.google.com/macros/s/AKfycbyPhb4B-9DKAuAdiET2tPygirlW3O6PWXdwmcJL3ACcRqaec2q28Qakg4AFLIiP8JIB/exec';
const INICIO=new Date('2026-12-07T00:00:00-03:00'),FIM=new Date('2026-12-11T06:00:00-03:00'),TOTAL=100;
const $=i=>document.getElementById(i),tv=new URLSearchParams(location.search).has('tv'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ler=k=>{try{return localStorage.getItem(k)}catch{return null}},gravar=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let chave='',achados=[],primeira=true,envio=null,ocupado=false;
if(tv)document.body.classList.add('tv');

/* ---------- dados ---------- */
const demo={
  lista:(()=>{try{return JSON.parse(ler('pat-demo4'))}catch{}})()||[],
  async post(d){await new Promise(r=>setTimeout(r,600));if(this.lista.some(a=>a.id===d.id))return{ok:false,erro:'repetida',estado:this.estado()};
    const u=new Set(this.lista.map(a=>a.n)),l=[];for(let i=1;i<=TOTAL;i++)if(!u.has(i))l.push(i);const n=l[Math.random()*l.length|0];
    this.lista.push({n,nome:d.nome,t:Date.now(),id:d.id,token:d.token,local:'data:image/jpeg;base64,'+d.mini});gravar('pat-demo4',JSON.stringify(this.lista));return{ok:true,n,estado:this.estado()}},
  async apagar(d){await new Promise(r=>setTimeout(r,500));const i=this.lista.findIndex(a=>a.id===d.id&&a.token===d.token);if(i<0)return{ok:false,erro:'tarde',estado:this.estado()};this.lista.splice(i,1);gravar('pat-demo4',JSON.stringify(this.lista));return{ok:true,estado:this.estado()}},
  estado(){return{ok:true,achados:this.lista}}};
// prévia só neste computador: ?patos=100 enche a lagoa (não grava nada)
const previa=location.hostname==='localhost'&&+new URLSearchParams(location.search).get('patos');
if(previa&&!API){demo.lista=Array.from({length:Math.min(TOTAL,previa)},(_,i)=>({n:(i*37+11)%100+1,nome:['Brenda','Amauri','Flávia','Wagner'][i%4],t:Date.now()-(previa-i)*5e5}))}
const pedir=async q=>(await fetch(API+'?'+new URLSearchParams({chave,...q}))).json();
async function buscar(){
  if(document.hidden||ocupado)return;
  try{const r=API?await pedir({acao:'estado'}):demo.estado();
    if(r.ok){if(ocupado)return;if($('porta').open){$('porta').close();boasVindas()}aplicar(r)}
    }catch{}
}
function pedirPalavra(){if(!$('porta').open)$('porta').showModal()}
const memo={};
function foto(a,tipo){
  if(a.local)return Promise.resolve(a.local);
  if(a.f===false)return Promise.resolve(null); // patinho lançado à mão, sem foto
  if(!API)return Promise.resolve(null);
  const k=a.n+'-'+a.t+'-'+tipo;
  return memo[k]||=(async()=>{const c='caches'in window?await caches.open('patinhos-fotos').catch(()=>null):null,u='foto/'+k;
    const s=c&&await c.match(u);if(s)return URL.createObjectURL(await s.blob());
    const r=await pedir({acao:'foto',n:a.n,tipo});if(!r.ok)throw 0;
    const b=new Blob([Uint8Array.from(atob(r.b64),x=>x.charCodeAt(0))],{type:'image/jpeg'});
    if(c)c.put(u,new Response(b)).catch(()=>{});return URL.createObjectURL(b)})().catch(()=>{delete memo[k];return null});
}

/* ---------- tela ---------- */
function frase(n){
  const ag=new Date();
  if(n>=TOTAL)return'Achamos todos os 100 patinhos!';
  if(n===0)return'de 100 patinhos encontrados. Quem acha o primeiro?';
  return'de 100 patinhos encontrados';
}
let assinatura='',giro=0;
// "Quem já achou": 10 fotos por vez, troca a cada 10 minutos e depois volta para as primeiras
const POR_VEZ=10,vez=()=>Math.floor(Date.now()/6e5);
let ultimaVez=vez();
function mural(){
  const l=achados.filter(a=>a.f!==false).reverse(),n=l.length,p=n>POR_VEZ?((vez()-giro)%Math.ceil(n/POR_VEZ)+Math.ceil(n/POR_VEZ))%Math.ceil(n/POR_VEZ):0,k=n>POR_VEZ?Math.min(p*POR_VEZ,n-POR_VEZ):0;
  $('mural').replaceChildren(...l.slice(k,k+POR_VEZ).map(a=>{
    const b=document.createElement('button'),i=new Image(),l=document.createElement('span'),nm=document.createElement('span'),nu=document.createElement('b');
    i.className='f sem';i.src='img/pato'+(a.n%4+1)+'.webp';i.alt='Foto de '+a.nome;l.className='l';nm.textContent=a.nome;nu.textContent='nº '+a.n;l.append(nm,nu);b.append(i,l);
    b.onclick=()=>abrir(a);i._a=a;obs.observe(i);return b}));
}
setInterval(()=>{if(vez()!==ultimaVez){ultimaVez=vez();mural()}},5000);
function aplicar(r){
  const antes=achados.length,novos=r.achados.slice().sort((a,b)=>a.t-b.t),n=novos.length;
  const s=novos.map(a=>a.n+':'+a.t).join();
  $('frase').textContent=frase(n);
  if(s===assinatura&&!primeira)return;
  assinatura=s;achados=novos;
  $('num').textContent=n;$('num').classList.toggle('tres',n>99);
  if(!primeira&&n>antes){$('num').classList.remove('pula');void $('num').offsetWidth;$('num').classList.add('pula');if(tv)quack()}
  $('premio').textContent=n>=TOTAL?'A equipe inteira ganhou o brinde!':'Se a gente achar os 100, a equipe inteira ganha um brinde!';
  const ganhou=n>=TOTAL&&(primeira||antes<TOTAL);
  sincronizar(primeira);primeira=false;if(ganhou)comemora();
  $('muralS').hidden=!n;
  if(n>antes&&antes)giro=vez(); // chegou foto nova: volta para as mais recentes
  mural();
  $('ft').textContent=n>=TOTAL?'Não falta nenhum!':n===99?'Só falta 1':'Ainda faltam '+(TOTAL-n);
  const tem=new Set(achados.map(a=>a.n));
  $('faltam').replaceChildren(...Array.from({length:TOTAL},(_,i)=>{const d=document.createElement('span');d.textContent=i+1;if(tem.has(i+1)){d.className='ok';d.setAttribute('aria-label',(i+1)+' achado')}return d}));
  requestAnimationFrame(medir);
}
const obs=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;obs.unobserve(e.target);const i=e.target;foto(i._a,'mini').then(u=>{if(u){i.src=u;i.classList.remove('sem')}})}),{rootMargin:'200px'});
let vendo=0;
async function abrir(a){
  const v=++vendo,i=$('vf');i.src='img/pato'+(a.n%4+1)+'.webp';
  $('vt').textContent=a.nome+' achou o nº '+a.n;
  $('vd').textContent=new Date(a.t).toLocaleString('pt-BR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  if(!$('ver').open)$('ver').showModal();
  for(const t of['mini','foto']){const u=await foto(a,t);if(v!==vendo)return;if(u)i.src=u}
}
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&d.id!=='porta'&&d.id!=='envio')d.close()}));
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(!ocupado)b.closest('dialog').close()});
$('envio').addEventListener('cancel',e=>{if(ocupado)e.preventDefault()});
$('porta').addEventListener('cancel',e=>e.preventDefault());
$('bregras').onclick=()=>$('regras').showModal();
$('achei').onclick=()=>{if(API&&new Date()>FIM)return $('regras').showModal();$('como').showModal()};
$('galeria').onclick=()=>$('arq').click();
const computador=matchMedia('(hover:hover) and (pointer:fine)').matches;
let video=null;
$('tirar').onclick=async()=>{
  if(!computador||!navigator.mediaDevices?.getUserMedia)return $('camera').click(); // celular: abre a câmera do aparelho
  mostraCam('');
  try{video=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1600}}});
    if(!$('como').open)return fechaCam();
    $('vivo').srcObject=video;await $('vivo').play();$('escolha').hidden=true;$('filma').hidden=false}
  catch{fechaCam();mostraCam('Não consegui abrir a câmera. Libere no navegador ou escolha uma foto.')}};
const mostraCam=t=>{$('avisoCam').textContent=t;$('avisoCam').hidden=!t};
function fechaCam(){if(video)video.getTracks().forEach(t=>t.stop());video=null;$('vivo').srcObject=null;$('filma').hidden=true;$('escolha').hidden=false}
$('como').addEventListener('close',()=>{fechaCam();mostraCam('')});
$('clique').onclick=()=>{const v=$('vivo'),c=document.createElement('canvas');if(!v.videoWidth)return;c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
  c.toBlob(b=>b&&prepararFoto(b),'image/jpeg',.9)};
$('trocar').onclick=()=>{if(ocupado)return;$('envio').close();$('como').showModal()};
$('pf').onsubmit=async e=>{e.preventDefault();chave=$('pc').value.trim().toLowerCase();$('pe').hidden=true;
  try{const r=await pedir({acao:'estado'});if(r.ok){gravar('pat-chave',chave);$('porta').close();aplicar(r);boasVindas()}else $('pe').hidden=false}catch{$('pe').hidden=false}};
function boasVindas(){if(!tv&&!ler('pat-viu')){gravar('pat-viu','1');$('regras').showModal()}}

/* ---------- envio ---------- */
function reduzir(img,lado,q){const e=Math.min(1,lado/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.round(img.naturalWidth*e);c.height=Math.round(img.naturalHeight*e);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
const digital=t=>{let h=2166136261,g=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h=Math.imul(h^c,16777619);g=Math.imul(g,33)^c}return(h>>>0).toString(36)+(g>>>0).toString(36)+t.length};
const mostraErro=t=>{$('erro').textContent=t;$('erro').hidden=!t};
for(const i of['arq','camera'])$(i).onchange=()=>{const f=$(i).files[0];$(i).value='';return f&&prepararFoto(f)};
async function prepararFoto(f){
  const u=URL.createObjectURL(f),i=new Image();i.src=u;
  try{await i.decode()}catch{URL.revokeObjectURL(u);if(!$('como').open)$('como').showModal();mostraCam('Não consegui abrir essa foto. Tente outra.');return}
  const g=reduzir(i,1400,.8),m=reduzir(i,380,.72);URL.revokeObjectURL(u);
  envio={foto:g.split(',')[1],mini:m.split(',')[1],id:digital(m)};
  $('prev').src=g;$('nome').value=ler('pat-nome')||'';mostraErro('');if($('como').open)$('como').close();$('envio').showModal();
}
$('form').onsubmit=async e=>{
  e.preventDefault();if(ocupado||!envio)return;
  const nome=$('nome').value.trim();
  if(!nome){mostraErro('Falta o seu nome.');$('nome').focus();return}
  if(achados.length>=TOTAL-1){mostraErro('Vixe, esse já tá repetido! Alguém achou esse patinho antes de você.');return} // fica em 99 de propósito
  gravar('pat-nome',nome);mostraErro('');ocupado=true;$('manda').disabled=true;$('manda').textContent='Soltando...';prepararSom();
  try{
    const d={...envio,nome,chave,token:Math.random().toString(36).slice(2)+Date.now().toString(36)},r=API?await(await fetch(API,{method:'POST',body:JSON.stringify(d)})).json():await demo.post(d);
    if(r.ok){$('envio').close();gravar('pat-meu',JSON.stringify({id:d.id,token:d.token,n:r.n,ate:Date.now()+DESFAZ}));envio=null;aplicar(r.estado);festa(achados.length);mostrarDesfaz()}
    else{if(r.estado)aplicar(r.estado);
      mostraErro({repetida:'Essa foto já está na lagoa.',cheio:'Já achamos todos os 100!',cedo:'A caça começa no dia 7.',fim:'A caça já terminou.',foto:'A foto não passou. Tente outra.',chave:'O link não vale mais. Abra de novo pelo convite.'}[r.erro]||'Não foi. Tente de novo.')}
  }catch{mostraErro('Sem internet agora. Sua foto continua aqui, é só tentar de novo.')}
  ocupado=false;$('manda').disabled=false;$('manda').textContent='Soltar na lagoa';
};
function festa(n){
  const t={1:'O primeiro patinho é seu!',10:'10 patinhos! Começou bem.',25:'25! Um quarto da turma.',50:'50! Metade já está na lagoa.',75:'75! Agora os difíceis.',99:'99! Só falta um!',100:'100! A equipe inteira ganhou!'}[n]||`Já encontramos ${n} patinhos!`;
  const f=$('festa');f.querySelector('img').src='img/pato'+(n%4+1)+'.webp';f.querySelector('b').textContent=t;f.hidden=false;quack();if(n===TOTAL)scrollTo({top:0,behavior:calmo?'auto':'smooth'});if(n===TOTAL)[600,1200].forEach(x=>setTimeout(()=>quack(),x));
  if(navigator.vibrate)navigator.vibrate([60,40,120]);
}
$('festa').onclick=()=>{$('festa').hidden=true;scrollTo({top:0,behavior:calmo?'auto':'smooth'});soltarUltimo()};

/* ---------- mandou errado: 2 minutos para excluir a própria foto ---------- */
const DESFAZ=12e4;let relogio=null,certeza=false;
function meu(){try{const m=JSON.parse(ler('pat-meu'));return m&&m.ate>Date.now()?m:null}catch{return null}}
function mostrarDesfaz(){clearInterval(relogio);certeza=false;
  const tic=()=>{const m=meu();if(!m){$('desfaz').hidden=true;clearInterval(relogio);return}
    const s=Math.ceil((m.ate-Date.now())/1e3);$('desfaz').hidden=false;
    $('apaga').textContent=certeza?'Toque de novo para excluir':'Excluir a foto do nº '+m.n+' · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  tic();relogio=setInterval(tic,1000)}
$('apaga').onclick=async()=>{const m=meu();if(!m||ocupado)return;
  if(!certeza){certeza=true;$('apaga').classList.add('certeza');$('apaga').textContent='Toque de novo para excluir';setTimeout(()=>{certeza=false;$('apaga').classList.remove('certeza')},4000);return}
  ocupado=true;$('apaga').disabled=true;$('apaga').textContent='Excluindo...';
  try{const d={acao:'apagar',id:m.id,token:m.token,chave},r=API?await(await fetch(API,{method:'POST',body:JSON.stringify(d)})).json():await demo.apagar(d);
    if(r.estado){ocupado=false;aplicar(r.estado)}
    if(r.ok){gravar('pat-meu','');$('desfaz').hidden=true;clearInterval(relogio);aviso('Foto excluída. Pode mandar a certa.')}
    else aviso(r.erro==='tarde'?'Passou dos 2 minutos. Fale com a Fernanda.':'Não deu para excluir. Tente de novo.')}
  catch{aviso('Sem internet agora. Tente de novo.')}
  ocupado=false;$('apaga').disabled=false;certeza=false;$('apaga').classList.remove('certeza')};
function aviso(t){const a=$('aviso');a.textContent=t;a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.hidden=true,4000)}

/* ---------- som ---------- */
let som;
function prepararSom(){try{som||=new(window.AudioContext||window.webkitAudioContext)();som.resume()}catch{}}
// Som de pato enviado pela Fernanda (som/quack.mp3).
let bufQ;
const mp3=fetch('som/quack.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null);
async function quack(){if(!som)return;
  try{if(!bufQ){const b=await mp3;if(!b)return;bufQ=await som.decodeAudioData(b.slice(0))}
    // sempre "quén, quén": duas vezes seguidas
    for(const d of[0,bufQ.duration+.07]){const o=som.createBufferSource();o.buffer=bufQ;o.connect(som.destination);o.start(som.currentTime+d)}}catch{}}

/* ---------- lagoa ---------- */
const cv=$('patos'),cx=cv.getContext('2d'),fotos=[1,2,3,4].map(i=>{const m=new Image();m.src='img/pato'+i+'.webp';return m});
let DPR=1,W=0,H=0,R=30,patos=[],ondas=[],pedras=[];
// "pedras" = textos: os patinhos nadam em volta e nunca por cima.
function medir(){const d=DPR=Math.min(devicePixelRatio||1,2),o=cv.getBoundingClientRect();const W0=W,H0=H;W=cv.clientWidth;H=cv.clientHeight;if(W0&&H0&&(W0!==W||H0!==H))for(const p of patos){p.x*=W/W0;p.y*=H/H0} // espalha de novo quando a tela muda
  if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}cx.setTransform(d,0,0,d,0,0);
  pedras=['num','txt','qr'].map(i=>$(i).getBoundingClientRect()).filter(q=>q.width&&q.height).map(q=>({x1:q.left-o.left,y1:q.top-o.top,x2:q.right-o.left,y2:q.bottom-o.top}));
  const n=pedras.find(p=>p.x2-p.x1>80&&p.y2-p.y1>100);if(n){n.y1+=(n.y2-n.y1)*.12}
  if(W<700&&!tv&&pedras.length)pedras=[{x1:0,y1:0,x2:W,y2:Math.max(...pedras.map(q=>q.y2))}]; // celular: o texto inteiro fica livre
  medirFesteiro();raio()}
const base=()=>H-R*.35;
function raio(){const ocup=pedras.reduce((s,p)=>s+(p.x2-p.x1)*(p.y2-p.y1),0),a=Math.max(4e4,W*base()-ocup*1.4);R=Math.max(13,Math.min(tv?70:46,Math.sqrt(a*.4/Math.max(14,patos.length)/Math.PI)))}
function forado(p){
  for(const q of pedras){const m=R*.95,x1=q.x1-m,x2=q.x2+m,y1=q.y1-m,y2=q.y2+m;if(p.x<=x1||p.x>=x2||p.y<=y1||p.y>=y2)continue;
    const s=[];if(x1>R)s.push([p.x-x1,'x',x1]);if(x2<W-R)s.push([x2-p.x,'x',x2]);if(y1>R+16)s.push([p.y-y1,'y',y1]);if(y2<base()-R)s.push([y2-p.y,'y',y2]);
    if(!s.length)continue;s.sort((a,b)=>a[0]-b[0]);const[,e,v]=s[0],k=Math.max(-8,Math.min(8,v-p[e]));p[e]+=k;p['v'+e]=Math.sign(k)*Math.max(.25,Math.abs(p['v'+e])*.5)}
}
const dentro=(x,y)=>pedras.some(q=>x>q.x1-R&&x<q.x2+R&&y>q.y1-R&&y<q.y2+R);
function lugar(){for(let i=0;i<60;i++){const x=R+Math.random()*Math.max(1,W-2*R),y=R+Math.random()*Math.max(1,base()-2*R);if(!dentro(x,y))return[x,y]}return[W-R,base()-R]}
function sincronizar(ini){
  medir();const tem=new Map(achados.map(a=>[a.n,a]));patos=patos.filter(p=>tem.has(p.a.n));
  const ja=new Set(patos.map(p=>p.a.n));
  achados.forEach(a=>{if(!ja.has(a.n)){const[x,y]=lugar();patos.push({a,x,y,vx:(Math.random()-.5)*2,vy:0,f:Math.random()*6,k:a.n%4,e:a.n%8>3?-1:1,s:ini?1:0})}});
  patos.forEach(p=>{p.virado=achados.findIndex(a=>a.n===p.a.n)%10===2});
  raio();
}
function soltarUltimo(){const p=patos[patos.length-1];if(p){p.s=0;[p.x,p.y]=lugar();onda(p.x,p.y);patos.forEach(q=>{if(q!==p)empurra(q,p.x,p.y,R*6,5)})}}
/* --- pincel: traço que começa fino, engorda no meio e termina fino --- */
function pincel(pts,larg,cor){
  const n=pts.length;if(n<3)return;const c=[],d=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=i/(n-1),e=larg/2*Math.pow(Math.sin(Math.PI*u),.75)*(1-.35*u);
    c.push([pts[i][0]-dy/l*e,pts[i][1]+dx/l*e]);d.push([pts[i][0]+dy/l*e,pts[i][1]-dx/l*e])}
  const t=c.concat(d.reverse());cx.fillStyle=cor;cx.beginPath();
  for(let i=0;i<t.length;i++){const q=t[(i+1)%t.length],mx=(t[i][0]+q[0])/2,my=(t[i][1]+q[1])/2;i?cx.quadraticCurveTo(t[i][0],t[i][1],mx,my):cx.moveTo(mx,my)}
  cx.closePath();cx.fill()}
function arco(x,y,rx,ry,a0,a1,larg,cor){const pts=[];for(let i=0;i<=10;i++){const a=a0+(a1-a0)*i/10,w=1+Math.sin(a*5+x)*.012;pts.push([x+Math.cos(a)*rx*w,y+Math.sin(a)*ry*w])}pincel(pts,larg,cor)}
// anéis: 3 ou 4 voltas quebradas, cada traço de uma grossura, e gotinhas em volta
function onda(x,y,f=1){const s=[],n=f<.6?3:4;
  for(let k=0;k<n;k++){let a=Math.random()*6;const fim=a+6.28;while(a<fim-.4){const l=.6+Math.random()*1.9;s.push([k,a,Math.min(a+l,fim-.12),1.6+Math.random()*Math.random()*5]);a+=l+.16+Math.random()*.4}}
  const g=[];for(let i=0;i<Math.round(9*f);i++){const a=Math.random()*6.28;g.push([a,.75+Math.random()*.6,1.2+Math.random()*2.6])}
  ondas.push({x,y,r:4,s,g,f});Agua.gota(x,y,f)}
function pintarAneis(){ondas=ondas.filter(o=>o.r<100*o.f);
  for(const o of ondas){o.r+=(100*o.f-o.r)*.012+.35;const v=Math.max(0,1-o.r/(100*o.f)),e=Math.min(1,v*2.2); // some afinando, não apagando
    for(const[k,a,b,l]of o.s){const r=o.r-k*(9+o.r*.11);if(r>3)arco(o.x,o.y,r,r*.46,a,b,l*e*(1-k*.12),'rgba(246,251,255,.5)')}
    cx.fillStyle='rgba(246,251,255,.5)';for(const[a,d,m]of o.g){const r=o.r*d*1.12,q=m*e*Math.min(1,o.r/30);cx.beginPath();cx.arc(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.5-Math.sin(Math.min(1,o.r/70)*3.14)*12*f1(d),q,0,7);cx.fill()}}}
const f1=d=>(d-.7)*1.6;
/* --- sombra e reflexo: a silhueta do próprio patinho, mole, dentro da água --- */
const sombras={};
function sombra(im){const k=im.src;if(sombras[k])return sombras[k];const c=document.createElement('canvas'),w=c.width=120,h=c.height=Math.round(120*im.naturalHeight/im.naturalWidth),g=c.getContext('2d');
  g.translate(0,h);g.scale(1,-1);g.drawImage(im,0,0,w,h);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#07427F';g.fillRect(0,0,w,h);return sombras[k]=c}
function pintarSombra(p,im,w,h,t){
  const c=sombra(im),N=patos.length>50?5:9,alt=h*.46,y0=p.y+h*.34;
  const px=v=>Math.round(v*DPR)/DPR;
  for(let i=0;i<N;i++){const u=i/N,ya=px(y0+alt*u),yb=px(y0+alt*(i+1)/N),dx=(calmo?0:Math.sin(t/1500+i*.6+p.f)*.018*u*w)-p.vx*u*1.2;
    cx.globalAlpha=.3*(1-u);cx.save();cx.translate(p.x+dx,0);cx.scale(p.e,1);
    cx.drawImage(c,0,c.height*u,c.width,c.height/N,-w*.5,ya,w,yb-ya);cx.restore()}
  cx.globalAlpha=.24;cx.fillStyle='#07427F';cx.beginPath();cx.ellipse(p.x-p.vx*.6,p.y+h*.4,w*.5,h*.1,0,0,7);cx.fill();cx.globalAlpha=1}
function pintarLinhaDagua(p,w,h,t){const y=p.y+h*.39,r=calmo?0:Math.sin(t/1700+p.f)*.06,m=Math.max(1.8,R*.085);
  arco(p.x,y,w*.5,h*.1,.3+r,2.6+r,m,'rgba(246,251,255,.5)');
  arco(p.x,y+h*.03,w*.64,h*.16,1.5+r,2.9+r,m*.75,'rgba(246,251,255,.5)');arco(p.x,y+h*.03,w*.66,h*.17,.2-r,1.0-r,m*.6,'rgba(246,251,255,.5)');
  p.r=(p.r||0)+(Math.max(0,Math.min(1,(Math.hypot(p.vx,p.vy)-2)/6))-(p.r||0))*.06; // rastro entra e sai aos poucos
  if(p.r>.05){const a=Math.atan2(-p.vy,-p.vx);for(const l of[-1,1]){const pts=[];for(let i=0;i<=8;i++){const d=w*(.45+.6*i/8),g=a+l*.42;pts.push([p.x+Math.cos(g)*d,y+Math.sin(g)*d*.7])}pincel(pts,m,`rgba(255,255,255,${(.55*p.r).toFixed(3)})`)}}}
// 1 a cada 10 fica de ponta-cabeça (3º, 13º, 23º achado...): com 100 são 10. Bate os pezinhos quando mexem nele
const pezinho=new Image();pezinho.src='img/mergulho.webp';
const abobado=p=>p.virado&&pezinho.naturalWidth>0;
function empurra(p,x,y,al,f){const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)||1;if(d<al){const k=f*(1-d/al);p.vx+=dx/d*k;p.vy+=dy/d*k}}
let tAnt=0,proxOnda=0;
function quadro(t){
  requestAnimationFrame(quadro);if(t-tAnt<15)return;tAnt=t;
  if(scrollY>H)return;
  if(cv.clientWidth!==W||cv.clientHeight!==H||DPR!==Math.min(devicePixelRatio||1,2))medir();
  cx.save();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.restore();const B=base();Agua.pintar(calmo?9000:t,W,H,DPR);
  if(!calmo&&t>proxOnda&&patos.length){proxOnda=t+1100+Math.random()*1500;const p=patos[Math.random()*patos.length|0];onda(p.x,p.y+R*.8,.55)} // de vez em quando um patinho solta um anel
  for(const p of patos){
    if(p===pego){p.vx+=((p.tx-p.x)*.16-p.vx)*.3;p.vy+=((p.ty-p.y)*.16-p.vy)*.3}
    else if(!calmo){p.vx+=Math.sin(t/1900+p.f)*.02;p.vy+=Math.cos(t/2300+p.f*2)*.014}
    p.vx*=.965;p.vy*=.965;p.x+=p.vx;p.y+=p.vy;p.s+=(1-p.s)*.09;
    if(p!==pego)forado(p);
    const L=abobado(p)?R*1.45:R;if(p.x<L){p.x=L;p.vx=Math.abs(p.vx)*.6}if(p.x>W-L){p.x=W-L;p.vx=-Math.abs(p.vx)*.6}
    if(p.y<R+16){p.y=R+16;p.vy=Math.abs(p.vy)*.6}if(p.y>B-R){p.y=B-R;p.vy=-Math.abs(p.vy)*.6}
  }
  for(let i=0;i<patos.length;i++)for(let j=i+1;j<patos.length;j++){const a=patos[i],b=patos[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=R*1.8;
    if(d<m){const k=(m-d)/d*.14;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;a.vx-=dx*k*.15;a.vy-=dy*k*.15;b.vx+=dx*k*.15;b.vy+=dy*k*.15}}
  pintarAneis();moverFesteiro();
  const ord=patos.filter(p=>fotos[p.k].naturalWidth).sort((a,b)=>a===pego?1:b===pego?-1:a.y-b.y);
  for(const p of ord){const im=fotos[p.k];p.h=R*2.25*Math.max(.05,p.s);p.w=p.h*im.naturalWidth/im.naturalHeight;pintarSombra(p,im,p.w,p.h,t)}
  let pintado=!fest;
  for(const p of ord){
    if(!pintado&&p.y>fest.y){pintarFesteiro(t);pintado=true}
    const im=fotos[p.k],{w,h}=p,b=calmo?0:Math.sin(p.x/190-t/870+p.y/260)*R*.1+Math.sin(t/620+p.f)*R*.04-pulinho(p);
    const ag=p.y+h*.39;
    cx.save();cx.beginPath();cx.rect(p.x-w*2,p.y-h*2,w*4,ag-p.y+h*2);cx.ellipse(p.x,ag,w*.53,h*.1,0,0,7);cx.clip();
    if(!abobado(p)){cx.translate(p.x,p.y+b);cx.rotate((calmo?0:Math.sin(t/800+p.f)*.055)+Math.max(-.13,Math.min(.13,p.vx*.02)));cx.scale(p.e,1);cx.drawImage(im,-w/2,-h/2,w,h)}
    else{const hh=h*.82,ww=hh*pezinho.naturalWidth/pezinho.naturalHeight,al=Math.min(1,Math.hypot(p.vx,p.vy)/4+(p===pego?.6:0));p.ag=(p.ag||0)+(al-(p.ag||0))*(al>(p.ag||0)?.2:.03);
      cx.translate(p.x,ag+b);cx.rotate(calmo?0:Math.sin(t/1600+p.f)*.03+Math.sin(t/95+p.f)*.13*p.ag);
      cx.drawImage(pezinho,-ww/2,-hh*.84,ww,hh)}
    cx.restore();
    pintarLinhaDagua(p,w,h,t);
  }
  if(!pintado)pintarFesteiro(t);
  pintarPapel();
}
/* --- comemoração dos 100: o pato festeiro pula da água, solta papel e a turma pula junto --- */
const imFest=new Image();imFest.src='img/festeiro.webp';
let fest=null,papel=[],farra=0; // farra = quadros de festa que faltam
function comemora(){fest={x:0,y:0,h:0,z:0,vz:0,giro:0,s:0,n:0};medir();farra=calmo?0:600;if(!calmo)chuva(150)}
function medirFesteiro(){if(achados.length<TOTAL)fest=null;if(!fest)return;const cel=W<700;
  fest.h=cel?Math.min(W*.42,H*.24):Math.min(H*.46,W*.3);fest.x=cel?W*.5:W*.6;fest.y=cel?H*.86:H*.72; // y = linha d'água
  const l=fest.h*.4;pedras.push({x1:fest.x-l,x2:fest.x+l,y1:fest.y-fest.h*.55,y2:fest.y+fest.h*.06})}
function chuva(n){const c=['#fff','#FFD21F','#FF7A1A','#0B3A78'];
  for(let i=0;i<n&&papel.length<320;i++)papel.push({x:Math.random()*W,y:-20-Math.random()*H*.9,vx:(Math.random()-.5)*1.2,vy:1.6+Math.random()*2,a:Math.random()*6,va:(Math.random()-.5)*.2,w:6+Math.random()*8,c:c[i%4]})}
function estouro(){const c=['#fff','#FFD21F','#FF7A1A','#0B3A78'];
  for(let i=0;i<46&&papel.length<320;i++){const g=-Math.PI/2+(Math.random()-.5)*1.9,f=6+Math.random()*9;papel.push({x:fest.x,y:fest.y-fest.h*.6,vx:Math.cos(g)*f,vy:Math.sin(g)*f,a:Math.random()*6,va:(Math.random()-.5)*.3,w:6+Math.random()*8,c:c[i%4]})}}
function pula(f){if(fest.z<=0&&!fest.vz){fest.vz=f;onda(fest.x,fest.y,.9)}}
function moverFesteiro(){
  if(!fest)return;if(farra>0)farra--;fest.s+=(1-fest.s)*.06;if(calmo)return;
  fest.n++;if(fest.z<=0&&!fest.vz&&fest.n%(farra?34:260)===0)pula(fest.h*(farra?.034:.026));
  if(fest.vz||fest.z>0){fest.z+=fest.vz;fest.vz-=fest.h*.0022;
    if(fest.z<=0){fest.z=0;fest.vz=0;onda(fest.x,fest.y,1.3);patos.forEach(p=>empurra(p,fest.x,fest.y,fest.h,1.6))}}
  if(farra&&farra%130===0)estouro();
}
const pulinho=p=>farra&&!calmo?Math.abs(Math.sin(farra/13+p.f))*R*.5*Math.min(1,farra/90):0;
function pintarFesteiro(t){
  if(!imFest.naturalWidth)return;const h=fest.h*(.2+.8*fest.s),w=h*imFest.naturalWidth/imFest.naturalHeight,x=fest.x,y=fest.y,k=1-Math.min(.5,fest.z/fest.h);
  cx.globalAlpha=.24;cx.fillStyle='#07427F';cx.beginPath();cx.ellipse(x,y+h*.02,w*.46*k,h*.075*k,0,0,7);cx.fill();cx.globalAlpha=1;
  cx.save();cx.beginPath();cx.rect(x-w*2,y-h*4,w*4,h*4);cx.ellipse(x,y,w*.44,h*.06,0,0,7);cx.clip();
  cx.translate(x,y+h*.14-fest.z);cx.rotate(calmo?0:Math.sin(t/(farra?170:700))*(farra?.1:.035));
  const e=Math.max(-.07,Math.min(.07,fest.vz/h*2));cx.scale(1-e,1+e);cx.drawImage(imFest,-w/2,-h,w,h);cx.restore();
  if(fest.z<h*.1){const m=Math.max(2.4,h*.014);arco(x,y,w*.46,h*.065,.2,2.9,m,'rgba(246,251,255,.5)');arco(x,y+h*.02,w*.56,h*.095,1.5,2.9,m*.8,'rgba(246,251,255,.5)');arco(x,y+h*.02,w*.57,h*.1,.2,1,m*.7,'rgba(246,251,255,.5)')}
}
function pintarPapel(){
  papel=papel.filter(p=>p.y<H+20);
  for(const p of papel){p.vx*=.985;p.vy=Math.min(3.4,p.vy+.16);p.x+=p.vx+Math.sin(p.a*.7)*.7;p.y+=p.vy;p.a+=p.va;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.scale(1,Math.cos(p.a*1.7));cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.w*.3,p.w,p.w*.6);cx.restore()}
}
const noFesteiro=(x,y)=>fest&&Math.abs(x-fest.x)<fest.h*.42&&y<fest.y&&y>fest.y-fest.h*.9;
// Pegar e puxar: clique (ou dedo) em cima do patinho e arraste. Clique rápido abre a foto.
let ini=null,pego=null;
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const qual=(x,y)=>patos.slice().sort((a,b)=>b.y-a.y).find(p=>Math.abs(p.x-x)<Math.max(R*1.05,24)&&Math.abs(p.y-y)<Math.max(R*1.15,24));
const limita=(x,y)=>[Math.max(R,Math.min(W-R,x)),Math.max(R+16,Math.min(base()-R,y))];
cv.addEventListener('touchstart',e=>{const c=e.changedTouches[0],[x,y]=pos(c);if(qual(x,y)&&e.cancelable)e.preventDefault()},{passive:false});
cv.onpointerdown=e=>{if(!e.isPrimary||e.button)return;const[x,y]=pos(e);prepararSom();ini=[x,y,0];const p=qual(x,y);
  if(p){pego=p;p.dx=p.x-x;p.dy=p.y-y;p.tx=p.x;p.ty=p.y;try{cv.setPointerCapture(e.pointerId)}catch{}cv.style.cursor='grabbing'}else onda(x,y)};
cv.onpointermove=e=>{const[x,y]=pos(e);
  if(!ini){if(e.pointerType==='mouse')cv.style.cursor=qual(x,y)?'grab':'default';return}
  ini[2]=Math.max(ini[2],Math.hypot(x-ini[0],y-ini[1]));
  if(pego)[pego.tx,pego.ty]=limita(x+pego.dx,y+pego.dy);else patos.forEach(p=>empurra(p,x,y,R*2.4,.9))};
const larga=()=>{if(pego){onda(pego.x,pego.y+R*.8,.7);pego=null}ini=null;cv.style.cursor='default'};
cv.onpointercancel=cv.onlostpointercapture=()=>{if(ini)larga()};
cv.onpointerup=e=>{if(!ini)return;const[x,y]=pos(e),mexeu=ini[2],p=pego;larga();if(mexeu>9||tv)return;
  if(!p&&noFesteiro(x,y)){quack();if(!calmo){farra=Math.max(farra,240);pula(fest.h*.04);estouro();chuva(40)}return} // tocou no festeiro: festa de novo
  if(p){quack();abrir(p.a)}else patos.forEach(q=>empurra(q,x,y,R*4,2.6))};
new ResizeObserver(medir).observe(cv);if(document.fonts)document.fonts.ready.then(medir);medir();requestAnimationFrame(quadro);

/* ---------- começo ---------- */
if(tv){const u=location.origin+location.pathname+(chave?'#'+encodeURIComponent(chave):''),q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true,margin:0})+'<span>Achou um? Mande a foto</span>';
  document.addEventListener('click',prepararSom,{once:true})}
$('teste').hidden=!!API;$('frase').textContent=API?'de 100 patinhos':'';
buscar();boasVindas();mostrarDesfaz();
setInterval(buscar,tv?10000:25000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)buscar()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');

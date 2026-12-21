// The cover: a tree whose leaves are labels and whose roots are knowledge. Plain JavaScript, no libraries.
// Nothing typed here is stored or sent.
{
const $=id=>document.getElementById(id);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const NS='http://www.w3.org/2000/svg',TAU=Math.PI*2;
const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>1-(1-t)**3;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t))+')'};

// ---- the OPAL ring: eight segments, starting with the one on top ----
const seg=(i,R,r)=>{const a=(i-.5)*TAU/8-TAU/4,b=a+TAU/8,p=(q,s)=>[q*Math.cos(s),q*Math.sin(s)];return[p(R,a),p(R,b),p(r,b),p(r,a)]};
const pts=a=>a.map(p=>p.map(n=>n.toFixed(1)).join()).join(' ');
for(const s of document.querySelectorAll('[data-mark]')){const[c,d]=s.dataset.mark.split(',');for(let i=0;i<8;i++)el('polygon',{points:pts(seg(i,96,40)),fill:i?c:d},s)}

// ---- examples ----
const EX={
  Communication:['I explained a new medication guide to patients at a clinic.',['the medication','the regulation','the patient population','the analysis behind it']],
  'Critical thinking':['I caught a dosing problem before an order left the pharmacy.',['the usual dose range','what else the patient takes','how the drug clears the body','what the trial measured']],
  Teamwork:['I kept a short-staffed dinner shift running at a restaurant.',['who works which station','what the tickets mean','which problems can wait','the closing checklist']],
  Leadership:['I ran the Saturday shift at a food pantry.',['the food safety rules','what each volunteer can do','who the pantry serves','the delivery schedule']]};
let pick='Communication';

// ---- the tree, grown once in its own units, then scaled to fit ----
const T=(()=>{const r=rng(41),segs=[],leaves=[];
  const grow=(x,y,a,len,w,d,t)=>{const n=5,w2=w*(d?.62:.74);let ang=a;
    for(let i=0;i<n;i++){ang+=(r()-.5)*(d?.34:.12);const nx=x+Math.sin(ang)*len/n,ny=y-Math.cos(ang)*len/n;
      segs.push([x,y,nx,ny,w+(w2-w)*i/n,w+(w2-w)*(i+1)/n,t+i*.022]);x=nx;y=ny}
    t+=.11;
    if(d>=3)for(let k=0,m=d>4?19:9;k<m;k++){const q=r()*TAU,s=Math.sqrt(r())*.1;leaves.push({x:x+Math.cos(q)*s*1.35,y:y+Math.sin(q)*s*.72,s:.011+r()*.013,a:r()*TAU,n:r(),t:t+.05+r()*.2,back:r()<.24})}
    if(d<5){const m=d===0?3:d<3?(r()<.35?3:2):2;for(let k=0;k<m;k++){const side=m===1?0:k/(m-1)*2-1;
      let na=ang*.72+side*(d?.62:.86)+(r()-.5)*.24;na=clamp(na,-1.5,1.5);grow(x,y,na,len*(d?.8:.98)*(.86+r()*.26),w2*(m===3?.72:.82),d+1,t)}}};
  grow(0,0,.06,.24,.062,0,0);
  let a=9,b=-9,c=9;for(const l of leaves){a=Math.min(a,l.x-.02);b=Math.max(b,l.x+.02);c=Math.min(c,l.y-.02)}
  const tmax=Math.max(...leaves.map(l=>l.t));for(const s of segs)s[6]/=tmax*1.25;for(const l of leaves)l.t/=tmax*1.25;
  for(const l of leaves)l.lit=clamp(.5-(l.y-c)/(-c)*.75-(l.x-(a+b)/2)/(b-a)*.6+(l.n-.5)*.75,0,1);
  return{segs,leaves,a,b,c}})();
const leafCol=l=>l.back?'#c2414b':l.lit>.86?'#ffe1d8':l.lit>.66?'#a63a63':l.lit>.45?'#6b3070':l.lit>.22?'#46306e':'#2c2156';
const leaf=(g,x,y,s,a)=>{const c=Math.cos(a)*s,n=Math.sin(a)*s;g.beginPath();[[-1,-.72],[1,-.72],[.44,.72],[-.44,.72]].forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](x+u*c-v*n,y+u*n+v*c));g.fill()};

// ---- layout ----
const scene=$('scene'),sky=$('sky'),tags=[],labels=[];let W,H,GY,S,BX,box,roots=[],fill=[],stones=[],dpr;
const TAGPOS=[[.15,.60,-4],[.36,.27,3],[.64,.55,-2],[.84,.33,4]];
Object.keys(EX).forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='tag';b.textContent=k;b.style.setProperty('--r',TAGPOS[i][2]+'deg');b.onclick=()=>choose(k);$('treespace').after(b);tags.push(b)});
tags.forEach(b=>$('treespace').append(b));
for(let i=0;i<4;i++){const d=document.createElement('div');d.className='rl';$('rootspace').append(d);labels.push(d)}
const fit=(c,top,w,h)=>{c.style.top=top+'px';c.style.width=w+'px';c.style.height=h+'px';c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);return g};
const rel=e=>{const a=e.getBoundingClientRect(),b=scene.getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}};
let gs,gr,gf;const LIFT=40;
function layout(){
  dpr=Math.min(2,devicePixelRatio||1);W=scene.clientWidth;H=scene.offsetHeight;GY=sky.offsetHeight;
  $('skybg').style.height=GY+'px';$('soilbg').style.top=GY+'px';
  const ts=rel($('treespace')),rs=rel($('rootspace')),wide=W>860;
  const availW=wide?Math.min(ts.w+W*.05,ts.w*1.16):ts.w+20,availH=GY-ts.y-(wide?0:6);
  S=Math.min(availW/(T.b-T.a),availH/-T.c);const mid=ts.x+ts.w/2;BX=mid-(T.a+T.b)/2*S;
  box={x:BX+T.a*S,y:GY+T.c*S,w:(T.b-T.a)*S,h:-T.c*S};
  tags.forEach((b,i)=>{const hw=b.offsetWidth/2+8;b.style.left=clamp(box.x+box.w*TAGPOS[i][0],hw,W-hw)-ts.x+'px';b.style.top=box.y+box.h*TAGPOS[i][1]-ts.y+'px'});
  gs=fit($('cSky'),0,W,GY+2);gr=fit($('cRoot'),GY,W,H-GY);gf=fit($('cFall'),0,W,GY+6);
  // the four named roots end at their labels
  const spots=wide?[[.13,.34],[.31,.74],[.74,.60],[.93,.27]]:[[.17,.34],[.36,.74],[.64,.80],[.84,.38]],old=roots;
  roots=spots.map(([u,v],i)=>{const tx=rs.x+rs.w*u,ty=rs.y+rs.h*v-GY,dx=tx-BX,r=rng(90+i),q=[],n=46,ph=r()*9;
    const P=[[BX+(u-.5)*S*.07,-2],[BX+dx*(wide?.62:.5),ty*.1],[tx-dx*.02,ty*.42],[tx,ty]];
    for(let k=0;k<=n;k++){const t=k/n,m=1-t,wob=Math.sin(t*11+ph)*7*t*m*2+Math.sin(t*23+ph*2)*3*t*m*2,b=j=>m**3*P[0][j]+3*m*m*t*P[1][j]+3*m*t*t*P[2][j]+t**3*P[3][j];q.push([b(0)+wob,b(1)+wob*.7])}
    const side=[];for(let k=7;k<n-1;k+=2+(r()*3|0)){const d=Math.atan2(q[k+1][1]-q[k][1],q[k+1][0]-q[k][0])+(r()<.5?-1:1)*(.5+r()*.7);side.push(hair(q[k][0],q[k][1],d,(24+r()*60)*(1.1-k/n*.6),r,k/n))}
    labels[i].style.left=tx-rs.x+'px';labels[i].style.top=ty+GY-rs.y+10+'px';
    return{q,side,p:old[i]?old[i].p:(still?1:0),to:old[i]?old[i].to:1,next:old[i]?old[i].next:null,own:old[i]&&old[i].own}});
  const r=rng(7);fill=[];
  for(let i=0;i<13;i++)fill.push(hair(BX+(r()-.5)*S*.06,0,.12+i/12*(Math.PI-.24),(rs.h*.5)*(.5+r()*.6),r,0,18,4.5));
  // a taproot runs on to the edge of the page and down through every layer
  if(wide){const gx=tapX(),t=[],hh=H-GY;for(let k=0;k<=60;k++){const u=k/60,m=1-u,b=(a,c,d,e)=>m**3*a+3*m*m*u*c+3*m*u*u*d+u**3*e;t.push([b(BX,BX+30,gx,gx)+Math.sin(u*14)*8*u*m*4,b(0,hh*1.05,hh*.75,hh+4)])}fill.tap=t}else fill.tap=null;
  stones=[];const s=rng(23);for(let i=0;i<(wide?46:22);i++){const x=s()*W,y=20+s()*(H-GY-40);if(wide&&x<rs.x-20&&y>20)continue;stones.push([x,y,3+s()*9,s()*TAU,s()])}
  drawSky(still?1:grown);drawRoots();tap();
}
function hair(x,y,d,len,r,at,n=9,w=2.2){const q=[[x,y]];for(let k=0;k<n;k++){d+=(r()-.5)*.5;d+=(Math.PI/2-d)*.06;x+=Math.cos(d)*len/n;y=Math.max(4,y+Math.sin(d)*len/n);q.push([x,y])}return{q,at,w}}

// ---- drawing ----
let grown=still?1:0;
function drawSky(t){const g=gs;g.clearRect(0,0,W,GY+2);
  const cx=box.x+box.w*.5,cy=box.y+box.h*.45,R=Math.min(box.h*.56,W*.46);
  for(let i=0;i<8;i++){g.fillStyle=i?'#ff8a70':'#ffd3c7';g.beginPath();seg(i,R,R*.42).forEach((p,k)=>g[k?'lineTo':'moveTo'](cx+p[0],cy+p[1]));g.closePath();g.fill()}
  // ridges
  [[.16,'#e0604f',.9,3],[.09,'#b84759',1.7,8]].forEach(([h,c,f,p])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,GY+2);for(let x=0;x<=W+8;x+=8){const u=x/900*f+p;g.lineTo(x,GY-GY*h*(.62+.24*Math.sin(u*2.1)+.13*Math.sin(u*5.3)+.03*Math.sin(u*17)))}g.lineTo(W,GY+2);g.fill()});
  const X=x=>BX+x*S,Y=y=>GY+y*S;
  const lv=(back)=>{for(const l of T.leaves){if(l.back!==back)continue;const k=clamp((t-l.t)/.16,0,1);if(k<=0)continue;g.fillStyle=leafCol(l);leaf(g,X(l.x),Y(l.y),l.s*S*ease(k)*(back?1.25:1),l.a)}};
  lv(true);
  g.lineCap='round';
  for(const pass of[0,1])for(const s of T.segs){if(t<s[6])continue;const w=(s[4]+s[5])/2*S;if(pass&&w<4)continue;g.strokeStyle=pass?'#6b4a86':'#1f1743';g.lineWidth=pass?w*.2:Math.max(1,w);const o=pass?-w*.3:0;g.beginPath();g.moveTo(X(s[0])+o,Y(s[1]));g.lineTo(X(s[2])+o,Y(s[3]));g.stroke()}
  // root flare and ground
  g.fillStyle='#1f1743';const f=S*.029,q=T.segs[1],fx=X(q[2]),fy=Y(q[3]);g.beginPath();g.moveTo(fx-f,fy);g.quadraticCurveTo(BX-f*1.15,GY-S*.025,BX-f*3.6,GY+2);g.lineTo(BX+f*3.6,GY+2);g.quadraticCurveTo(BX+f*1.15,GY-S*.025,fx+f,fy);g.fill();
  g.fillStyle='#30255f';g.beginPath();g.moveTo(0,GY+2);for(let x=0;x<=W+6;x+=6)g.lineTo(x,GY-5-3*Math.sin(x/61)-2*Math.sin(x/23+1)-9*Math.exp(-(((x-BX)/(S*.16))**2)));g.lineTo(W+6,GY+2);g.fill();
  lv(false);
  const r=rng(5);for(let i=0;i<46;i++){const x=BX+(r()+r()-1)*box.w*.8,k=r(),y=GY-7-r()*3;g.fillStyle=['#a63a63','#ffd3c7','#6b3070','#f2513e'][k*4|0];if(t>.6)leaf(g,x,y,S*(.01+r()*.009),r()*TAU)}
}
const line=(g,q,upto,w0,w1,c0,c1)=>{const n=q.length-1,m=n*upto;for(let k=0;k<m;k++){const u=k/n,f=Math.min(1,m-k),a=q[k],b=q[k+1];g.lineWidth=w0+(w1-w0)*Math.sqrt(u);g.strokeStyle=c1?mix(c0,c1,u):c0;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);g.stroke()}};
function drawRoots(){const g=gr;g.clearRect(0,0,W,H);g.lineCap='round';
  for(const[x,y,s,a,k]of stones){g.fillStyle=k<.5?'#43367f':'#271d50';leaf(g,x,y,s,a)}
  for(const h of fill)line(g,h.q,still?1:clamp(grown*1.3,0,1),h.w,.8,'#6f60aa');
  if(fill.tap)line(g,fill.tap,still?1:clamp(grown*1.2,0,1),S*.022,10,'#a897d6');
  roots.forEach((R,i)=>{for(const h of R.side)if(R.p>h.at)line(g,h.q,clamp((R.p-h.at)*3,0,1),h.w,.7,'#b9a9e0');
    line(g,R.q,R.p,S*.026,3,'#eadff8','#ff9d82');
    const on=R.p>.93&&R.to===1;if(on){const e=R.q[R.q.length-1];g.fillStyle='#ff9d82';g.beginPath();g.arc(e[0],e[1],5.5,0,TAU);g.fill()}
    labels[i].style.opacity=on?1:0});
  const v=g.createLinearGradient(0,0,0,34);v.addColorStop(0,'rgba(48,37,95,1)');v.addColorStop(1,'rgba(48,37,95,0)');g.fillStyle=v;g.fillRect(0,0,W,34);
}
// ---- motion: growth, root changes, falling leaves ----
let t0=0,run=false,seen=true;const falling=[];const fr=rng(Date.now());
const drop=()=>{const l=T.leaves[fr()*T.leaves.length|0];falling.push({x:BX+l.x*S,y:GY+l.y*S,s:l.s*S,a:fr()*TAU,v:26+fr()*26,w:fr()*9,c:['#6b3070','#a63a63','#ffe1d8','#372b68'][fr()*4|0]})};
let last=0,next=0;
function frame(now){if(!seen){run=false;return}
  const dt=Math.min(.05,(now-last)/1000);last=now;t0=t0||now;
  if(grown<1){grown=clamp((now-t0)/2300,0,1);drawSky(grown)}
  let busy=grown<1;for(const R of roots){if(grown<.25)continue;if(R.next!=null&&R.p<=.3){R.to=R.next?1:.3;R.next=null;write()}const to=R.next!=null?.28:R.to,d=to-R.p;if(Math.abs(d)>.002){R.p+=Math.sign(d)*Math.min(Math.abs(d),dt*(d<0?2.6:.95));busy=true}}
  if(busy)drawRoots();
  if(grown===1){if(now>next&&falling.length<9){drop();next=now+1100+fr()*1500}
    gf.clearRect(0,0,W,GY+6);for(let i=falling.length;i--;){const l=falling[i];l.y+=l.v*dt;l.x+=Math.sin(now/700+l.w)*24*dt-7*dt;l.a+=Math.cos(now/600+l.w)*1.6*dt;if(l.y>GY-8){falling.splice(i,1);continue}gf.fillStyle=l.c;leaf(gf,l.x,l.y,l.s,l.a)}}
  requestAnimationFrame(frame)}
const wake=()=>{if(!run&&!still){run=true;last=performance.now();requestAnimationFrame(frame)}};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)wake()}).observe(scene);

// ---- the sentence ----
const word=$('word'),did=$('did'),ks=[0,1,2,3].map(i=>$('k'+i));let shown=[];
const mine=()=>did.value.trim()||ks.some(k=>k.value.trim());
const things=()=>mine()?ks.map(k=>k.value.trim()):EX[pick][1];
const join=a=>a.length<2?a[0]:a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1];
function write(){roots.forEach((R,i)=>{if(R.next==null&&shown[i])labels[i].textContent=shown[i]})}
function sentence(){const me=mine(),th=things().filter(Boolean),w=(word.value.trim()||pick);
  let s=me?did.value.trim():EX[pick][0];if(s){s=s[0].toUpperCase()+s.slice(1);if(!/[.!?]$/.test(s))s+='.'}
  $('old').textContent='“I have strong '+(/^[A-Z][a-z]/.test(w)?w[0].toLowerCase()+w.slice(1):w).replace(/\s+skills?$/i,'')+' skills.”';
  $('new').textContent='“'+(s||'(Add the one time you did it.)')+(th.length?' To do that, I had to know '+join(th)+'.':'')+'”';
  $('follow').textContent=th.length?'Be ready for the next question, because now there is one: “How did you learn '+th[0]+'?”':'Now add what you had to know. That is the part nobody can fake.';
  $('state').textContent=me?'Yours.':'An invented example. Yours replaces it as you type.';}
function regrow(){const t=things();roots.forEach((R,i)=>{const was=shown[i]||'';if(was===t[i])return;
    if(was&&t[i]&&mine()&&R.to===1&&R.own)labels[i].textContent=t[i];
    else if(still){R.p=R.to=t[i]?1:.3;labels[i].textContent=t[i]}else R.next=t[i]?1:0;
    R.own=!!mine()});
  shown=t.slice();if(still){drawRoots()}else wake()}
function hints(){did.placeholder=EX[pick][0];ks.forEach((k,i)=>k.placeholder=EX[pick][1][i])}
function choose(k){pick=k;word.value=k;tags.forEach(b=>b.setAttribute('aria-pressed',b.textContent===k));hints();regrow();sentence();if(!still&&grown===1)for(let i=0;i<16;i++)drop()}
for(const i of[word,did,...ks])i.addEventListener('input',()=>{regrow();sentence()});
$('copy').onclick=async()=>{const t=$('new').textContent.replace(/^“|”$/g,'');let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}
  $('copy').textContent=ok?'Copied':'Select the sentence to copy it';setTimeout(()=>$('copy').textContent='Copy the sentence',2200)};

// ---- layer edges ----
document.querySelectorAll('[data-edge]').forEach((s,i)=>{const r=rng(300+i),a=r()*9,b=r()*9;let d='M0 27';for(let x=0;x<=1200;x+=12)d+='L'+x+' '+(13+7*Math.sin(x/140+a)+3.4*Math.sin(x/47+b)+1.6*Math.sin(x/19+a)).toFixed(1);
  const e=el('svg',{class:'edge',viewBox:'0 0 1200 26',preserveAspectRatio:'none','aria-hidden':'true'});el('path',{d:d+'L1200 27Z',fill:s.dataset.edge},e);s.prepend(e)});

// ---- the taproot beside the page ----
const tapX=()=>W-Math.max(26,Math.min(70,(W-1120)/4));
let tapTop=0,tapLen=0;
function tap(){const v=$('tap');v.replaceChildren();if(W<=1180)return;
  const layers=[...document.querySelectorAll('[data-tap]')],top=v.parentElement.getBoundingClientRect().top;tapTop=scene.offsetHeight;
  const end=$('about').getBoundingClientRect().top-top+260;tapLen=end-tapTop;v.setAttribute('width',W);v.setAttribute('height',end);
  const G=el('linearGradient',{id:'tg',gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:0,y2:end},el('defs',{},v));
  layers.forEach(l=>{const b=l.getBoundingClientRect();for(const y of[b.top-top-12,b.bottom-top-12])el('stop',{offset:clamp(y/end,0,1),'stop-color':l.dataset.tap},G)});
  const gx=tapX(),r=rng(77),L=[],R=[],amp=Math.min(16,(W-gx)*.4);let hairs='';
  for(let y=tapTop-3;y<=end;y+=14){const u=(y-tapTop)/tapLen,on=clamp((y-tapTop)/200,0,1),x=gx+on*amp*(Math.sin(y/170)*.7+Math.sin(y/67)*.3),w=5*(1-u)**.7+.6;L.push([x-w,y]);R.unshift([x+w,y]);
    if(r()<.17&&u<.97&&u>.01){const s=r()<.5?-1:1,l=(14+r()*(W-gx)*.7)*(s<0?.6:1);hairs+=`M${x} ${y}q${s*l*.5} ${l*.1} ${s*l*.8} ${l*.7}t${s*l*.1} ${l*.6}`}}
  el('path',{d:hairs,fill:'none',stroke:'url(#tg)','stroke-width':1.8,'stroke-linecap':'round'},v);el('polygon',{points:pts(L.concat(R)),fill:'url(#tg)'},v);dive()}
function dive(){if(!tapLen)return;const y=still?1e9:scrollY+innerHeight*.72;$('tap').style.clipPath=`inset(0 0 ${Math.max(0,tapTop+tapLen-y)}px 0)`}
addEventListener('scroll',dive,{passive:true});

// ---- the spiral ----
{const s=$('spiral'),first=s.firstChild,cx=280,cy=215,at=a=>{const k=(a-45)/810,R=172*(1-k)+34*k;return[cx+R*1.18*Math.cos(a/360*TAU),cy+R*.92*Math.sin(a/360*TAU)]};
  let prev=at(45);for(let a=51;a<=855;a+=6){const p=at(a),k=(a-45)/810;s.insertBefore(el('path',{d:`M${prev}L${p}`,stroke:mix('#6f8bb0','#f2513e',k),'stroke-width':8+k*12,'stroke-linecap':'round',fill:'none'}),first);prev=p}
  [45,135,225,315].forEach(a=>{const p=at(a);el('circle',{cx:p[0],cy:p[1],r:15,fill:'#fff'},s);el('circle',{cx:p[0],cy:p[1],r:7,fill:'#372b68'},s)});}

// ---- one box breath ----
{const v=$('breath').querySelector('svg'),ps=[];for(let i=0;i<8;i++)ps.push(el('polygon',{points:pts(seg(i,97,58)),fill:'#fff','fill-opacity':.28,stroke:'#fff','stroke-opacity':.5},v));
  let on=0;const names=['Breathe in','Hold','Breathe out','Hold'];
  $('breathe').onclick=()=>{const id=++on,start=performance.now();let was=-1;$('breathe').textContent='Start again';ps.forEach(p=>{p.setAttribute('fill','#fff');p.setAttribute('fill-opacity',.28)});
    const step=now=>{if(id!==on)return;const t=(now-start)/1000,ph=Math.min(3,t/4|0),f=clamp((t-ph*4)/4,0,1),e=.5-.5*Math.cos(f*Math.PI);
      if(t>=16){$('phase').innerHTML='That was<br>one.';v.style.setProperty('--s',.82);return}
      if(!still)v.style.setProperty('--s',.72+.28*[e,1,1-e,0][ph]);
      const q=t/2|0;ps.forEach((p,i)=>{if(i<=q){p.setAttribute('fill','#f2513e');p.setAttribute('fill-opacity',1)}});
      const n=t|0;if(n!==was){was=n;const b=document.createElement('b');b.textContent=n%4+1;b.setAttribute('aria-hidden','true');$('phase').replaceChildren(names[ph],b)}
      requestAnimationFrame(step)};requestAnimationFrame(step)}}

// ---- go ----
shown=things().slice();labels.forEach((l,i)=>l.textContent=shown[i]);tags.forEach(b=>b.setAttribute('aria-pressed',b.textContent===pick));hints();
layout();wake();
let rt;const again=()=>{clearTimeout(rt);rt=setTimeout(layout,60)};
const ro=new ResizeObserver(again);ro.observe(document.body);document.fonts&&document.fonts.ready.then(again);
}

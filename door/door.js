// The office door. Plain JavaScript, no libraries. Nothing typed on the page is stored or sent.
{
const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),make=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const NS='http://www.w3.org/2000/svg';
const seg=(i,R,r)=>{const T=Math.PI/4,a=(i-.5)*T-Math.PI/2,b=a+T;return[[R,a],[R,b],[r,b],[r,a]].map(([q,s])=>(q*Math.cos(s)).toFixed(1)+','+(q*Math.sin(s)).toFixed(1)).join(' ')};
const ring=(svg,R,r,f)=>[0,1,2,3,4,5,6,7].map(i=>{const p=document.createElementNS(NS,'polygon');p.setAttribute('points',seg(i,R,r));p.setAttribute('fill',f(i));svg.append(p);return p});
document.querySelectorAll('[data-ring]').forEach(s=>{const[a,b]=s.dataset.ring.split(',');ring(s,96,40,i=>i?a:b)});

// ---- walking in: scrolling opens the door, then carries you through it ----
[[4,18,'#372b68'],[3,15,'#f2513e'],[5,17,'#314f75'],[3,19,'#fff'],[4,14,'#798fa8'],[3,17,'#372b68'],[5,16,'#b32a1a'],[3,18,'#314f75']].forEach(([w,h,c])=>{const i=document.createElement('i');i.style.cssText=`width:${w}em;height:${h}em;background:${c}`;$('bk').append(i)});
const walk=$('walk'),stage=$('stage'),hall=$('hall'),dw=$('dw');let busy=false;
function step(){busy=false;if(still)return;const run=walk.offsetHeight-stage.offsetHeight,p=clamp(scrollY/run,0,1);
  const open=clamp(p/.5,0,1),q=clamp((p-.22)/.7,0,1),z=q*q*(3-2*q),W=stage.clientWidth,H=stage.clientHeight;
  const cx=dw.offsetLeft+dw.offsetWidth/2,cy=dw.offsetTop+dw.offsetHeight*.42,k=Math.max(W/dw.offsetWidth,H/dw.offsetHeight)*1.7;
  stage.style.setProperty('--p',open);stage.style.setProperty('--open',1-(1-open)**2);
  hall.style.transformOrigin=cx+'px '+cy+'px';hall.style.transform=z?`translate(${(W/2-cx)*z}px,${(H/2-cy)*z}px) scale(${k**z})`:'';
  $('fade').style.opacity=clamp((p-.78)/.18,0,1);hall.style.pointerEvents=z>.1?'none':''}
const ask=()=>{if(!busy){busy=true;requestAnimationFrame(step)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);step();

// "Come in" walks at a human pace; a wheel, a touch, or a key takes back control
$('enter').onclick=e=>{if(still)return;e.preventDefault();const a=scrollY,b=$('inside').getBoundingClientRect().top+scrollY,s=performance.now();let on=true;const off=()=>on=false;
  for(const n of['wheel','touchstart','keydown'])addEventListener(n,off,{once:true,passive:true});
  const go=now=>{if(!on)return;const t=clamp((now-s)/2600,0,1);scrollTo({top:a+(b-a)*(t<.5?2*t*t:1-2*(1-t)**2),behavior:'instant'});if(t<1)requestAnimationFrame(go);else{history.replaceState(null,'','#inside');$('inside').tabIndex=-1;$('inside').focus({preventScroll:true})}};requestAnimationFrame(go)};
// opening one question closes another; keep the one you clicked where it was
document.querySelectorAll('.ask summary').forEach(s=>s.addEventListener('click',()=>{const y=s.getBoundingClientRect().top;setTimeout(()=>scrollBy({top:s.getBoundingClientRect().top-y,behavior:'instant'}),0)}));

// ---- "communication about what?" ----
const L={
 'Good communication skills':['communication about what?','I can explain…','to…','a return policy','customers who are upset','worked the service desk at a store',(a,b)=>`explain ${a} to ${b}`],
 'Critical thinking':['critical thinking about what?','I can tell whether…','because I know…','a study supports its headline','how a comparison group works','reviewed articles for my research methods class',(a,b)=>`tell whether ${a}, because I know ${b}`],
 'Leadership':['leading whom, through what?','I can lead…','through…','a crew of six volunteers','a Saturday rush','ran the weekend shift at a food pantry',(a,b)=>`lead ${a} through ${b}`],
 'Teamwork':['teamwork on what?','I can work with…','to…','nurses and front-desk staff','keep a clinic schedule on time','covered the check-in desk last summer',(a,b)=>`work with ${a} to ${b}`],
 'Problem solving':['which problems?','I can fix…','because I know…','a spreadsheet that gives the wrong total','how its formulas depend on each other','kept the budget for my club',(a,b)=>`fix ${a}, because I know ${b}`]};
const lab=$('lab'),bl=['b1','b2','b3'].map($);for(const k in L)lab.append(new Option(k));
const tidy=s=>s.trim().replace(/[.\s]+$/,'');
function answer(){const d=L[lab.value],own=bl.map(b=>tidy(b.value)),any=own.some(Boolean),v=any?own.map(x=>x||'____'):d.slice(3,6);
  $('aq').textContent=d[0];$('l1').textContent=d[1];$('l2').textContent=d[2];bl.forEach((b,i)=>b.placeholder=d[3+i]);
  $('ans').textContent=`“I can ${d[6](v[0],v[1])}. I learned how when I ${v[2]}.”`;
  $('ansn').textContent=!any?'An invented example. Type yours over it.':own.every(Boolean)?'That one can be checked. Expect a follow-up question, and be glad to get it.':'Keep going. Fill in the blanks.'}
lab.onchange=()=>{bl.forEach(b=>b.value='');answer()};bl.forEach(b=>b.oninput=answer);answer();
$('copy').onclick=async()=>{const t=$('ans').textContent.replace(/[“”]/g,'');let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){const a=make('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}$('copy').textContent=ok?'Copied':'Select it to copy';setTimeout(()=>$('copy').textContent='Copy it',2000)};

// ---- a row of choices ----
const choice=(box,opts,fn)=>{box.replaceChildren(...opts.map(o=>{const b=make('button','',o);b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>{[...box.children].forEach(c=>c.setAttribute('aria-pressed',c===b));fn(o)};return b}))};
const press=(box,o)=>[...box.children].forEach(c=>c.setAttribute('aria-pressed',c.textContent===o));

// ---- should I believe it? ----
const C=[['Can you open the original source, not a summary of it?','where the number came from','the original source'],
 ['Was it done by someone who isn’t selling the result?','that whoever ran it wasn’t selling the result','who ran it and what they gain'],
 ['Was there a comparison group?','that there was a comparison group','what happened to people who didn’t get it'],
 ['Does the thing they measured match the thing they claim?','that the measure fits the claim','what was actually measured']],R=[];
C.forEach(([q],i)=>{const row=make('div','q'),p=make('p','',q),g=make('div','pick');p.id='c'+i;g.setAttribute('role','group');g.setAttribute('aria-labelledby',p.id);choice(g,['Yes','No','Can’t tell'],o=>{R[i]=o;verdict()});row.append(p,g);$('chk').append(row)});
const list=a=>a.length<2?a.join(''):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);
function verdict(){const n=R.filter(Boolean).length;if(n<4){$('ver').textContent=`${4-n} to go.`;$('vern').textContent='';return}
  const yes=C.filter((c,i)=>R[i]==='Yes'),no=C.filter((c,i)=>R[i]!=='Yes');
  $('ver').textContent=!no.length?'It has earned some trust. Match your confidence to the size of the study and the stakes.':R[0]!=='Yes'?'Not yet. Until you can open the source, all you have is somebody’s sentence.':no.length===1?'Close, with one hole in it.':'Not yet. It may be true, but this isn’t what would show it.';
  $('vern').textContent=(yes.length?`What you know: ${list(yes.map(c=>c[1]))}. `:'')+(no.length?`What to verify next: ${list(no.map(c=>c[2]))}.`:'What to verify next: whether anyone else has found the same thing.')}

// ---- which test? ----
let A='A number',B='Compare groups',G='Two separate groups';
const T={'Two separate groups':['Independent-samples t test','Two different sets of people, one number from each person.'],'The same people twice':['Paired-samples t test','Each person is compared with themselves, before and after.'],'Three or more groups':['One-way ANOVA','For separate groups. If it is significant, a post hoc test shows which groups differ.']};
function test(){const num=A==='A number',grp=B==='Compare groups';$('r1').hidden=!num;$('r2').hidden=!num||!grp;for(const r of['r1','r2'])$(r).style.display=$(r).hidden?'none':'';
  const t=!num?['Chi-square test of independence','Counts of people in categories, asking whether two category variables are related. Each person is counted once.']:grp?T[G]:B==='Relate two numbers'?['Pearson correlation','Two numbers from each person, asking how closely they move together in a straight line.']:['Linear regression','One or more numbers used to predict another.'];
  $('test').textContent=t[0];$('testn').textContent=t[1]}
choice($('g0'),['A number','A category'],o=>{A=o;test()});choice($('g1'),['Compare groups','Relate two numbers','Predict one from another'],o=>{B=o;test()});choice($('g2'),Object.keys(T),o=>{G=o;test()});press($('g0'),A);press($('g1'),B);press($('g2'),G);test();

// ---- one box breath ----
{const v=$('breath').querySelector('svg'),ps=ring(v,97,60,()=>'#e4d8ea');let on=0;const N=['Breathe in','Hold','Breathe out','Hold'];
 $('breathe').onclick=()=>{const id=++on,s=performance.now();let was=-1;$('breathe').textContent='Start again';ps.forEach(p=>p.setAttribute('fill','#e4d8ea'));
  const go=now=>{if(id!==on)return;const t=(now-s)/1000,ph=Math.min(3,t/4|0),e=.5-.5*Math.cos(clamp((t-ph*4)/4,0,1)*Math.PI);
   if(t>=16){$('phase').textContent='That was one.';v.style.setProperty('--s',.86);return}
   if(!still)v.style.setProperty('--s',.74+.26*[e,1,1-e,0][ph]);ps.forEach((p,i)=>i<=(t/2|0)&&p.setAttribute('fill','#f2513e'));
   if((t|0)!==was){was=t|0;const b=make('b','',was%4+1);b.setAttribute('aria-hidden','true');$('phase').replaceChildren(N[ph],b)}requestAnimationFrame(go)};requestAnimationFrame(go)}}

// ---- the shelf ----
{const S=document.querySelectorAll('.shelf'),li=[...$('pubs').children],K=[['#f2513e','#1b1438',94],['#fff','#1b1438',88],['#ffe6de','#1b1438',82],['#ffb39f','#1b1438',90],['#798fa8','#1b1438',79],['#314f75','#fff',92],['#f6d9d0','#1b1438',84],['#b32a1a','#fff',78],['#5a4a96','#fff',91],['#b4c3d4','#1b1438',95],['#1b1438','#fff',83],['#e9a08d','#1b1438',77]],all=[];
 const show=i=>{all.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$('card').replaceChildren(...[...li[i].cloneNode(true).childNodes])};
 li.forEach((l,i)=>{const b=make('button','sp');b.type='button';b.style.cssText=`--c:${K[i][0]};--ink:${K[i][1]};height:${K[i][2]}%`;b.append(make('span','',l.dataset.s),make('i','',l.dataset.y));b.onclick=()=>show(i);all.push(b);S[i<6?0:1].append(b)});show(0)}

// ---- the note ----
$('memo').oninput=()=>{const t=$('memo').value.trim();$('send').href='mailto:bragg.cb@ccsu.edu?subject=A%20note%20on%20your%20door'+(t?'&body='+encodeURIComponent(t):'')};
}

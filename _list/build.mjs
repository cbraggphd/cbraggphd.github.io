// Builds /list/index.html, the owner's unlisted directory of every page and tool.
//
//   node _list/build.mjs                     refresh the public entries and their dates; keep the locked section as is
//   LIST_PASS='…' node _list/build.mjs       also refresh the locked (instructor) section: it is decrypted from the
//                                           current page, its dates refreshed, and encrypted again
//   LIST_PASS='…' LIST_LOCKED=file.json node _list/build.mjs   replace the locked section with the entries in file.json
//
// Run it from the repository root, with opal-ccsu/opal and opal-ccsu/labbench cloned beside this repository
// (../opal and ../labbench). Dates come from origin/main of each repository, so fetch first.
// The passphrase is never written to any file. Public entries live in _list/pages.json; the locked entries exist
// only inside the encrypted block in list/index.html.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {webcrypto as wc} from 'node:crypto';

const REPOS={'cbraggphd.github.io':'.','opal':'../opal','labbench':'../labbench'};
const OUT='list/index.html';
const pub=JSON.parse(readFileSync('_list/pages.json','utf8'));
const PASS=process.env.LIST_PASS||'';

// ---- last change to a page: its folder, minus any other page folders inside it ----
// every folder in a repository that has its own index.html, so a page never takes the date of a page inside it
const dirCache={};
function pageDirs(repo){if(dirCache[repo])return dirCache[repo];const dir=REPOS[repo];let list=[];
  try{list=execFileSync('git',['-C',dir,'ls-tree','-r','--name-only','origin/main'],{encoding:'utf8'}).split('\n').filter(f=>/(^|\/)index\.html$/.test(f)).map(f=>f.replace(/\/?index\.html$/,'')).filter(Boolean);}catch(e){}
  return dirCache[repo]=list;}
function lastChange(all,x){
  const dir=REPOS[x.repo];if(!dir||!existsSync(dir))return '';
  const spec=x.path?[x.path]:['index.html'];
  if(x.path)pageDirs(x.repo).filter(d=>d!==x.path&&d.startsWith(x.path+'/')).forEach(d=>spec.push(':(exclude)'+d));
  try{return execFileSync('git',['-C',dir,'log','-1','--format=%cs','origin/main','--',...spec],{encoding:'utf8'}).trim();}catch(e){return '';}
}
// ---- the lock (the same scheme as the grading tools' example answers) ----
const b64=u=>Buffer.from(u).toString('base64'),unb64=s=>new Uint8Array(Buffer.from(s,'base64'));
async function keyFrom(pass,salt){const base=await wc.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  return wc.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function lock(obj,pass){const salt=wc.getRandomValues(new Uint8Array(16)),iv=wc.getRandomValues(new Uint8Array(12));
  const ct=await wc.subtle.encrypt({name:'AES-GCM',iv},await keyFrom(pass,salt),new TextEncoder().encode(JSON.stringify(obj)));
  return {v:1,kdf:'PBKDF2-SHA256',iter:600000,salt:b64(salt),iv:b64(iv),ct:b64(new Uint8Array(ct))};}
async function unlock(L,pass){const pt=await wc.subtle.decrypt({name:'AES-GCM',iv:unb64(L.iv)},await keyFrom(pass,unb64(L.salt)),unb64(L.ct));return JSON.parse(new TextDecoder().decode(pt));}
const currentLock=()=>{if(!existsSync(OUT))return null;const m=/const LOCKED=(\{.*?\});/.exec(readFileSync(OUT,'utf8'));return m?JSON.parse(m[1]):null;};

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=new Date().toISOString().slice(0,10);

let LOCKED=currentLock(),lockedNote='kept';
if(PASS){
  let locked=null;
  if(process.env.LIST_LOCKED)locked=JSON.parse(readFileSync(process.env.LIST_LOCKED,'utf8'));
  else if(LOCKED){try{locked=(await unlock(LOCKED,PASS)).items;}catch(e){console.error('That passphrase does not open the current locked section. Nothing written.');process.exit(1);}}
  if(locked){const both=pub.concat(locked);locked.forEach(x=>{x.updated=lastChange(both,x);});LOCKED=await lock({items:locked,refreshed:today},PASS);lockedNote='refreshed ('+locked.length+' entries)';}
}
pub.forEach(x=>{x.updated=lastChange(pub,x);});

const groups=[];pub.forEach(x=>{let g=groups.find(g=>g.name===x.group);if(!g)groups.push(g={name:x.group,items:[]});g.items.push(x);});
const fmtDate=d=>{if(!d)return '—';const [y,m,dd]=d.split('-').map(Number);return new Date(Date.UTC(y,m-1,dd)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});};
const card=x=>'<li class="item" data-q="'+esc((x.title+' '+x.desc+' '+x.url).toLowerCase())+'"><a class="t" href="'+esc(x.url)+'">'+esc(x.title)+'</a><span class="u">'+esc(x.url.replace(/^https:\/\//,''))+'</span><p class="d">'+esc(x.desc)+'</p><p class="m">Updated '+esc(fmtDate(x.updated))+'</p></li>';

const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<title>List</title>
<!--
  The owner's unlisted directory of every page and tool. Nothing links here, and no page should.
  Built by _list/build.mjs from _list/pages.json; do not edit this file by hand.
  Instructor tools are in the locked block below: AES-GCM with a key from the owner's passphrase.
-->
<style>
:root{--bg:#F4F6F8;--paper:#fff;--ink:#1D2733;--mute:#5B6878;--rule:#E1E6EC;--accent:#372B68;--link:#2C4A9A;--chip:#EEF1F6;
  box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root{--bg:#12161C;--paper:#1A2029;--ink:#E6EAF0;--mute:#9AA6B5;--rule:#2A323E;--accent:#B9AEE8;--link:#9DB7FF;--chip:#232B37}}
*,*::before,*::after{box-sizing:inherit;margin:0;padding:0}
body{font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--ink)}
.wrap{max-width:60rem;margin:0 auto;padding:1.25rem 1rem 3rem}
h1{font-size:1.5rem;color:var(--accent);letter-spacing:-.01em}
.top{display:flex;gap:.75rem 1.25rem;align-items:baseline;justify-content:space-between;flex-wrap:wrap;margin-bottom:.9rem}
.top .note{font-size:.85rem;color:var(--mute)}
#q{width:100%;font:inherit;padding:.6rem .8rem;border:1px solid var(--rule);border-radius:8px;background:var(--paper);color:var(--ink);margin-bottom:1.25rem}
#q:focus-visible,a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--link);outline-offset:2px}
section{margin-bottom:1.6rem}
h2{font-size:.85rem;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);margin:0 0 .5rem}
ul{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(17.5rem,1fr));gap:.6rem}
.item{background:var(--paper);border:1px solid var(--rule);border-radius:10px;padding:.7rem .85rem .65rem;display:flex;flex-direction:column;min-width:0}
.t{color:var(--link);font-weight:650;text-decoration:none;line-height:1.3}
.t:hover{text-decoration:underline}
.u{font-size:.75rem;color:var(--mute);overflow-wrap:anywhere;margin-top:.1rem}
.d{font-size:.9rem;margin-top:.35rem;flex:1}
.m{font-size:.75rem;color:var(--mute);margin-top:.45rem}
.lockbox{background:var(--paper);border:1px dashed var(--rule);border-radius:10px;padding:.9rem 1rem;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}
.lockbox input{font:inherit;padding:.45rem .6rem;border:1px solid var(--rule);border-radius:7px;background:var(--bg);color:var(--ink);min-width:14rem}
button{font:inherit;font-weight:600;padding:.45rem .9rem;border-radius:7px;border:1px solid var(--accent);background:var(--accent);color:var(--paper);cursor:pointer}
button.ghost{background:transparent;color:var(--accent)}
.msg{font-size:.85rem;color:var(--mute)}
.hidden{display:none!important}
.empty{color:var(--mute);font-size:.9rem}
</style>
</head>
<body>
<main class="wrap">
<div class="top"><h1>List</h1><p class="note">Every page and tool · ${pub.length} public, plus the locked instructor tools · refreshed ${esc(fmtDate(today))}</p></div>
<input id="q" type="search" placeholder="Filter by name, description, or address" aria-label="Filter the list" autocomplete="off">
${groups.map(g=>'<section><h2>'+esc(g.name)+'</h2><ul>'+g.items.map(card).join('')+'</ul></section>').join('\n')}
<section id="lockedSec"><h2>Instructor tools (locked)</h2>
<form class="lockbox" id="lockForm"><label for="pw">Passphrase</label><input id="pw" type="password" autocomplete="current-password" spellcheck="false"><button type="submit">Unlock</button><span class="msg" id="msg"></span></form>
<div id="lockedList"></div></section>
<p class="empty hidden" id="none">Nothing matches.</p>
</main>
<script>
const LOCKED=${JSON.stringify(LOCKED)};
(function(){
  const $=s=>document.querySelector(s),q=$('#q');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmt=d=>{if(!d)return '\\u2014';const p=d.split('-').map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2])).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});};
  function filter(){const t=q.value.trim().toLowerCase();let any=false;
    document.querySelectorAll('section').forEach(s=>{let n=0;s.querySelectorAll('.item').forEach(li=>{const on=!t||li.dataset.q.includes(t);li.classList.toggle('hidden',!on);if(on)n++;});
      const lockSec=s.id==='lockedSec';s.classList.toggle('hidden',!lockSec&&!n);if(n)any=true;});
    $('#none').classList.toggle('hidden',any||!t);}
  q.addEventListener('input',filter);
  // a word after the address (?q=…) starts the page filtered: the browser shortcut "list <word>" uses this.
  // If it only matches locked tools, the passphrase box gets the cursor.
  const pre=new URLSearchParams(location.search).get('q');
  if(pre&&pre.trim()){q.value=pre.trim();filter();if(LOCKED&&!document.querySelector('.item:not(.hidden)'))$('#pw').focus();}
  const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function open(pass){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(LOCKED.salt),iterations:LOCKED.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(LOCKED.iv)},key,b64(LOCKED.ct))));}
  function show(data){const groups=[];data.items.forEach(x=>{let g=groups.find(g=>g.name===x.group);if(!g)groups.push(g={name:x.group,items:[]});g.items.push(x);});
    $('#lockedList').innerHTML=groups.map(g=>'<h2 style="margin-top:.9rem">'+esc(g.name)+'</h2><ul>'+g.items.map(x=>'<li class="item" data-q="'+esc((x.title+' '+x.desc+' '+x.url).toLowerCase())+'"><a class="t" href="'+esc(x.url)+'">'+esc(x.title)+'</a><span class="u">'+esc(x.url.replace(/^https:\\/\\//,''))+'</span><p class="d">'+esc(x.desc)+'</p><p class="m">Updated '+esc(fmt(x.updated))+'</p></li>').join('')+'</ul>').join('')+
      '<p style="margin-top:.7rem"><button type="button" class="ghost" id="relock">Lock again</button></p>';
    $('#lockForm').classList.add('hidden');$('#relock').addEventListener('click',()=>{$('#lockedList').innerHTML='';$('#lockForm').classList.remove('hidden');$('#pw').value='';filter();});filter();}
  if(!LOCKED){$('#lockForm').innerHTML='<span class="msg">No locked section has been built yet.</span>';}
  else $('#lockForm').addEventListener('submit',async e=>{e.preventDefault();const m=$('#msg');
    if(!window.crypto||!crypto.subtle){m.textContent='This browser cannot unlock this section.';return;}
    m.textContent='Checking\\u2026';try{show(await open($('#pw').value));m.textContent='';}catch(err){m.textContent='That passphrase did not work.';$('#pw').select();}});
})();
</script>
</body>
</html>
`;
writeFileSync(OUT,html);
console.log('wrote '+OUT+': '+pub.length+' public entries; locked section '+(LOCKED?lockedNote:'missing (run with LIST_PASS and LIST_LOCKED)'));

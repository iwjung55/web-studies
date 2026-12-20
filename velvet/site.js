'use strict';
const byId = id => document.getElementById(id);
const note = byId('note');
const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
let rev = 0;
const copyButtons = [...document.querySelectorAll('[data-copy]')];
function resetCopy(){
  rev++;
  copyButtons.forEach(b=>{b.querySelector('span').textContent=b.dataset.label;b.classList.remove('done')});
  byId('status').textContent='';
  byId('manual').hidden=true;
  byId('plain').value='';
}
for (const b of copyButtons) {
  b.dataset.label=b.querySelector('span').textContent;
  b.addEventListener('click', async()=>{
    resetCopy();
    if(byId("feedback"))b.closest("details").append(byId("feedback"));
    const version=rev;
    const value=byId(b.dataset.copy).textContent;
    try{
      await navigator.clipboard.writeText(value);
      if (version!==rev) return;
      b.querySelector('span').textContent='Copied';
      b.classList.add('done');
      byId('status').textContent=b.dataset.label.replace('Copy ','')+' copied to clipboard.';
      setTimeout(()=>{if(rev===version)resetCopy()},2600);
    }catch{
      if (version!==rev) return;
      byId('manual').hidden=false;
      byId('plain').value=value;
      byId('plain').focus();
      byId('plain').select();
      byId('status').textContent='Use your device’s copy command on the selected text.';
    }
  });
}
if(note){
 const opts=[...document.querySelectorAll('.choice')];
 let active=opts[0], preference='', dimension='', transition;
 const prefs=byId('preferences');
 const dismissMotion=()=>{ transition?.cancel(); transition=null };
 motionOff.addEventListener?.('change',dismissMotion);
 function preferences(){
   const [prompt,values]=JSON.parse(active.dataset.prefs);
   dimension=prompt;
   preference='';
   byId('topic').textContent=active.dataset.topic;
   byId('prompt').textContent=prompt+' (optional)';
   prefs.replaceChildren(...values.map(label=>{
     const b=document.createElement('button');
     b.type='button';
     b.className='preference';
     b.textContent=label;
     b.setAttribute('aria-pressed','false');
     b.addEventListener('click',()=>{
       preference=preference===label?'':label;
       for(const other of prefs.children)other.setAttribute('aria-pressed',String(other.textContent===preference));
       update();
     });
     return b;
   }));
 }
 function selectTopic(btn){
   if(!btn||btn===active)return;
   active=btn;
   opts.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   preferences();
   update();
   dismissMotion();
   if(!motionOff.matches && byId('detail').animate){
     transition=byId('detail').animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'cubic-bezier(.23,1,.32,1)'});
   }
 }
 const looksPrivate=t=>/api[ _-]?key\s*[:=]|(?:password|passphrase|access[ _-]?token|client[ _-]?secret|secret[ _-]?key|token)\s*[:=]|bearer\s+\S+|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:sk[-_]|gh[pousr]_|github_pat_|AKIA|AIza)[\w-]{12,}/i.test(t);
 function update(blocked=false){
   resetCopy();
   if(blocked||looksPrivate(note.value)){
     note.value='';
     byId('warn').textContent='Possible secret removed. Please leave out passwords, keys and tokens.';
   }else{byId('warn').textContent=''}
   byId('detail').textContent=active.dataset.detail;
   const text=['Hi! '+active.dataset.question,preference ? dimension+' · '+preference : '',note.value.trim()].filter(Boolean).join('\n\n');
   byId('message').textContent=text;
 }
 note.addEventListener('paste',e=>{
   if(looksPrivate(e.clipboardData?.getData('text/plain')||'')){e.preventDefault();update(true)}
 });
 note.addEventListener('input',()=>update());
 function clearNote(){note.value='';preferences();update()}
 byId('clear').addEventListener('click',()=>{clearNote();note.focus()});
 for(const btn of opts)btn.addEventListener('click',()=>selectTopic(btn));
 for(const a of document.querySelectorAll('[data-pick]')){
   a.addEventListener('click',()=>selectTopic(opts[Number(a.dataset.pick)]));
 }
 window.addEventListener('pagehide',clearNote);
 window.addEventListener('pageshow',clearNote);
 clearNote();
}
document.documentElement.classList.add('ready');
for(const img of document.images){
 const frame=img.closest('.hero, .pic');
 if(!frame) continue;
 function refresh(){frame.classList.toggle('missing',img.complete && !img.naturalWidth)}
 img.addEventListener('error',refresh);
 img.addEventListener('load',refresh);
 refresh();
}

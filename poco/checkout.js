'use strict';
(() => {
 const get=id=>document.getElementById(id);
 const all=s=>Array.from(document.querySelectorAll(s));
 const heading=get('stage'), initial=heading.textContent, kind=get('kind').textContent, tip=get('tip').textContent;
 const groups=all('.group'),filters=all('#filters button'),search=get('find');
 const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 const fmt=n=>money.format(n/100);
 let current='choose', category='all', motion, last, y=0;
 const quote=()=>category==='quote';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 reduce.addEventListener?.('change',()=>motion?.cancel());
 const items=all('.dish').map(el=>({
  el, label:el.querySelector('b').textContent, cents:Number(el.dataset.cents), max:Number(el.dataset.limit), n:0,
  group:el.closest('.group').dataset.group,add:el.querySelector('.add'),less:el.querySelector('.less'),amount:el.querySelector('.amount')
 }));
 if(!items.length||!items.every(i=>Number.isSafeInteger(i.cents)&&i.cents<10000000&&(i.group==='quote'?i.cents===0:i.cents>0)&&[1,12].includes(i.max)))return;
 const selected=()=>items.filter(i=>i.n>0&&(i.group==='quote')===quote());
 function counts(rows){const n=rows.reduce((s,i)=>s+i.n,0);return n+(n===1?' item':' items')}
 function show(){
  const q=search?.value.trim().toLowerCase()||'';
  filters.forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.filter)));
  for(const i of items)i.el.hidden=!!q&&!i.el.querySelector('.info').textContent.toLowerCase().includes(q);
  for(const g of groups)g.hidden=!(category==='all'?g.dataset.group!=='quote':g.dataset.group===category)||!g.querySelector('.dish:not([hidden])');
  get('none').hidden=groups.some(g=>!g.hidden);
  get('explain').hidden=!quote();
  heading.textContent=quote()?'Catering menu':initial;
  refresh();
 }
 function control(i,dir){
  const b=document.createElement('button');
  b.type='button';b.className=dir<0?'down':'up';
  b.textContent=dir===-100?'Remove':dir<0?'−':'+';
  b.setAttribute('aria-label',(dir===-100?'Remove ':dir<0?'Decrease ':'Increase ')+i.label);
  b.addEventListener('click',()=>change(i,dir,b));
  return b;
 }
 for(const i of items){
  const row=document.createElement('div'); row.className='entry'; row.hidden=true;
  const details=document.createElement('div'); details.className='row';
  const label=document.createElement('span'), cost=document.createElement('b');
  details.append(label,cost);
  const btns=document.createElement('div');btns.className='line-actions';
  const down=control(i,-1),up=control(i,1),remove=control(i,-100);
  btns.append(down,up,remove); row.append(details,btns);
  get('lines').append(row);
  Object.assign(i,{row,labelNode:label,cost,btns,down,up,remove});
  i.add.addEventListener('click',()=>change(i,i.n&&i.max===1?-1:1,i.add));
  i.less.addEventListener('click',()=>change(i,-1,i.less));
 }
 function refresh(){
  const rows=selected(),price=quote()?'By quote':fmt(rows.reduce((sum,i)=>sum+i.n*i.cents,0));
  for(const i of items){
   const on=i.n>0, multi=i.max>1;
   i.el.classList.toggle('on',on);
   i.amount.hidden=i.less.hidden=!on||!multi;
   i.amount.textContent=i.n;
   i.add.querySelector('span').textContent=on?'Remove':'Add';
   i.add.setAttribute('aria-label',(on?(multi?'Add another ':'Remove '):'Add ')+i.label);
   if(!multi)i.add.setAttribute('aria-pressed',String(on));
   i.add.disabled=multi&&i.n>=i.max;
   i.row.hidden=!rows.includes(i);
   if(i.row.hidden)continue;
   i.labelNode.textContent=(multi?i.n+' × ':'')+i.label;
   i.cost.textContent=quote()?'':fmt(i.n*i.cents);
   i.btns.hidden=current!=='review'&&current!=='choose';
   i.down.hidden=i.up.hidden=current!=='review'||!multi;
   i.up.disabled=i.n>=i.max;i.down.disabled=i.n<=1;
  }
  get('empty').hidden=!!rows.length;
  get('kind').textContent=quote()?'Catering request':kind;
  get('totalLabel').textContent=quote()?'Pricing':'Demo total';
  get('total').textContent=get('sum').textContent=price;
  get('itemCount').textContent=counts(rows);
  get('review').disabled=!rows.length;
  get('skipCart').hidden=!rows.length;
  get('review').firstChild.nodeValue=!rows.length?'Choose items ':quote()?'Review request ':'Review cart ';

  get('complete').firstChild.nodeValue=quote()?'Simulate request ':'Simulate payment ';
  get('decline').hidden=quote();
  get('tip').textContent=quote()?'Review the dishes and quantities for your event. This demo does not contact the caterer.':tip;
  get('result').textContent=quote()?'No request was sent. The kitchen would confirm quantities, availability and pricing.':'No payment, order or booking was created.';
  get('announcement').textContent=counts(rows)+', '+price;
 }
 function change(i,delta,btn){
  if(!['choose','review'].includes(current)||(i.group==='quote')!==quote())return;
  const wasRow=i.row.contains(btn);
  i.n=Math.min(i.max,Math.max(0,i.n+delta));
  if(!wasRow)last=i;
  if(!selected().length&&current==='review'){render('choose',true);return}
  refresh();
  if(!btn.getClientRects().length||btn.disabled){
   const focus=wasRow?(i.n?(btn===i.up?i.down:i.up):selected()[0]?.remove||filters[0]):i.n?i.less:i.add;
   focus.focus({preventScroll:true});
  }
 }
 function render(next,animate){
  current=next;
  document.body.dataset.state=next;
  heading.textContent={review:quote()?'Review your request':'Review your cart',declined:'Demo declined',done:'Demo complete'}[next]||initial;
  const visible={choose:['choose','next'],review:['reviewing','decide'],declined:['failed','retry'],done:['finished','restart']}[next];
  for(const k of ['choose','next','reviewing','decide','failed','retry','finished','restart'])get(k).hidden=!visible.includes(k);
  const step=next==='choose'?0:next==='review'?1:2;
  all('.steps li').forEach((el,i)=>i===step?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'));
  if(next==='choose')show();else refresh();
  const focus=next==='choose'&&last?.add.getClientRects().length?(last.add.disabled?last.less:last.add):heading;
  if(animate)focus.focus({preventScroll:true});
  window.scrollTo({top:next==='choose'?y:0,behavior:'instant'});
  motion?.cancel();
  if(animate&&!reduce.matches&&get('actions').animate)motion=get('actions').animate([{opacity:.72,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'});
 }
 function reset(start=false){
  for(const i of items)if(!start||(i.group==='quote')===quote())i.n=0;
  if(!start)category='all';
  last=null;y=0;if(search)search.value='';
  render('choose',start);
 }
 filters.forEach(b=>b.addEventListener('click',()=>{
  if(current!=='choose')return;
  const top=get('choose').getBoundingClientRect().top;
  category=b.dataset.filter;last=null;show();
  if(top<0)get('choose').scrollIntoView({block:'start',behavior:'instant'});
 }));
 get('skipCart').addEventListener('click',()=>get('review').click());
 search?.addEventListener('input',show);
 get('showall').addEventListener('click',()=>{search.value='';category='all';show();search.focus()});
 for(const [id,from,to] of [['review','choose','review'],['edit','review','choose'],['decline','review','declined'],['complete','review','done'],['retry','declined','review'],['restart','done','choose']]){
  get(id).addEventListener('click',()=>{
   if(current!==from||!selected().length||id==='decline'&&quote())return;
   if(id==='review')y=scrollY;
   if(id==='restart')reset(true);else render(to,true);
  });
 }
 const img=document.querySelector('.shot img');
 img.addEventListener('error',()=>img.parentElement.hidden=true);
 if(img.complete&&!img.naturalWidth)img.parentElement.hidden=true;
 get('offline').hidden=true;get('flow').hidden=false;reset();
 window.addEventListener('pageshow',e=>{if(e.persisted)reset()});
})();

'use strict';
const group=document.querySelector('[role="group"]');
const projects=Array.from(document.querySelectorAll('article'));
function show(name) {
  let count=0;
  for(const card of projects){
    card.hidden=name!=='All'&&name!==card.dataset.category;
    if(!card.hidden)count++;
  }
  for(const button of group.children) button.setAttribute('aria-pressed',String(button.dataset.filter===name));
  document.getElementById('count').textContent=count+' concepts';
}
group.hidden=false;
for(const button of group.children)button.addEventListener('click',()=>show(button.dataset.filter));
window.addEventListener('hashchange',()=>{
 const selected=projects.find(p=>'#'+p.id===location.hash);
 if(selected?.hidden){show('All');selected.scrollIntoView()}
});

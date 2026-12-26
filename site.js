'use strict';
const menu=document.querySelector('.menu'),nav=document.querySelector('#navegacao');
document.body.classList.add('enhanced');
menu.hidden=false;
function showNav(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
  nav.classList.toggle('open',open);
  if(open)nav.querySelector('a').focus({preventScroll:true});
}
menu.addEventListener('click',()=>showNav(!nav.classList.contains('open')));
nav.addEventListener('click',()=>showNav(false));
document.addEventListener('keydown',evt=>{
  if(evt.key==='Escape'&&nav.classList.contains('open')){showNav(false);menu.focus()}
});
const rail=document.querySelector('.volumes');
if(rail){
  const row=document.querySelector('.advance'),[prev,next]=row.querySelectorAll('button');
  function track(){
    const max=rail.scrollWidth-rail.clientWidth;
    row.hidden=max<=0;
    prev.disabled=rail.scrollLeft<2;
    next.disabled=rail.scrollLeft>=max-2;
    row.style.setProperty('--amount',Math.min(100,(rail.scrollLeft+rail.clientWidth)*100/rail.scrollWidth)+'%');
  }
  const step=dir=>{
    const stride=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
    const visible=Math.max(1,Math.floor((rail.clientWidth+1)/stride));
    rail.scrollBy({left:dir*visible*stride,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  prev.addEventListener('click',()=>step(-1));
  next.addEventListener('click',()=>step(1));
  rail.addEventListener('scroll',track,{passive:true});
  window.addEventListener('resize',track);
  track();
}
const search=document.querySelector('#busca');
if(search){
  const books=Array.from(document.querySelectorAll('.book'));
  const buttons=Array.from(document.querySelectorAll('.topics button'));
  const empty=document.querySelector('.no-results');
  const count=document.querySelector('.counter');
  const clean=s=>s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const index=books.map(b=>{
    const fields=Array.from(b.querySelectorAll('h2,p'),el=>el.textContent);
    fields.push(buttons[Number(b.dataset.theme)+1].textContent);
    return clean(fields.join(' '));
  });
  let topic='-1';
  function filter(){
    const terms=clean(search.value).split(/\s+/);
    let n=0;
    books.forEach((b,i)=>{
      b.hidden=(topic!=='-1'&&b.dataset.theme!==topic)||!terms.every(s=>index[i].includes(s));
      if(!b.hidden)n++;
    });
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(topic===b.dataset.theme)));
    count.textContent=n===1?'1 livro':n+' livros';
    empty.hidden=n>0;
  }
  function clearFilters(){search.value='';topic='-1';filter()}
  document.querySelector('.filter').hidden=false;
  search.addEventListener('input',filter);
  buttons.forEach(b=>b.addEventListener('click',()=>{topic=b.dataset.theme;filter()}));
  empty.querySelector('button').addEventListener('click',()=>{clearFilters();search.focus()});
  function reveal(id){
    const b=books.find(el=>el.id===id);
    if(b){if(b.hidden)clearFilters();b.scrollIntoView({block:'start'})}
  }
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href^="#"]');
    if(a&&books.some(b=>b.id===a.hash.slice(1)&&b.hidden))clearFilters();
  });
  window.addEventListener('hashchange',()=>reveal(location.hash.slice(1)));
  filter();
  if(location.hash)requestAnimationFrame(()=>reveal(location.hash.slice(1)));
}

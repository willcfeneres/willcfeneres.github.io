'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const url=file=>window.localMedia?.[file] || 'media/'+file;
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';

const dlg=$('#cinema'),film=$('#film'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const tryPlay=v=>v.play().catch(()=>{});
const groups={cinema:[9,5,6,7,8],author:[0,1],mais:[2,3,4]};
const allFilms=Object.values(groups).flat();
let current=-1,cards=allFilms,returnFocus;
$('#watch').onclick=()=>openMovie(-1);
function chooseMovie(i,t=0){
 if(!cards.includes(i))$('[data-cat=all]').click();
 openMovie(i,t)
}
function stopPreview(card){
 const v=card.querySelector('video');if(!v)return;
 v.pause();v.removeAttribute('src');v.load();v.remove();
 card.querySelector('.poster').classList.remove('active')
}
allFilms.forEach(i=>{
 const f=filmes[i],vertical=i>1&&f.id!=='abalone';
 const card=document.createElement('button');
 card.className='card'+(vertical?' vertical':'');
 card.setAttribute('aria-label','Assistir a '+f.nome+' • '+f.marca);
 card.setAttribute('aria-haspopup','dialog');
 card.innerHTML='<span class="poster"><img alt="" loading="lazy" src="'+url(f.id+f.capa+'.jpg')+'"><i class="disc">'+icon('play')+'</i><span class="time">'+f.duracao+'</span></span>'+
 '<span class="caption"><span class="eyebrow">'+(groups.cinema.includes(i)?f.tipo+' · '+f.marca:i<2?['Animação com IA','Skate · Vídeo com IA'][i]:f.tipo)+'</span><span class="title">'+f.nome+icon('up')+'</span><span class="tease">'+f.chamada+'</span></span>';
 const item=document.createElement('article');
 item.className='project'+(vertical?' portraitCard':f.id==='abalone'?' feature abalone':'')+(f.id==='joia'?' feature':'');
 const line=document.createElement('span');
 line.className='lineInfo';
 line.innerHTML='<span class="lineName">'+f.nome+'</span><span class="lineSector">'+f.marca+(groups.mais.includes(i)?' · '+f.tipo:'')+'</span><span class="format">'+(!vertical?'16:9':'9:16')+'</span><span class="duration">'+f.duracao+'</span>'+icon('play');
 line.setAttribute('aria-hidden','true');
 card.append(line);
 item.append(card);
 if(f.id==='joia'){
  const poster=card.querySelector('.poster');
  [2,3].forEach(num=>{let pic=document.createElement('img');pic.alt='';pic.loading='lazy';pic.src=url(f.id+num+'.jpg');poster.append(pic)});
  $('.grid').append(item)
 }else $('.grid').append(item);
 if(processos[f.id]){
  const action=document.createElement('button');
  action.className='making caseLink';action.innerHTML='Ver processo '+icon('up');
  action.setAttribute('aria-label','Processo de criação de '+f.nome);
  action.onclick=()=>showProcess(i);
  const row=document.createElement('div');row.className='processRow';
  const refs={voo:['meia','voosb0','voosalto'],skate:['ficha','skatesb','pista3d']};
  if(refs[f.id]){const list=document.createElement('span');list.className='samples';
   for(const key of refs[f.id]){const thumb=document.createElement('img');thumb.loading='lazy';thumb.src=url(key+'.jpg');thumb.alt='';list.append(thumb)}
   action.prepend(list)}
  row.append(action);item.append(row)
 }
 let delay;
 function cancel(){clearTimeout(delay);stopPreview(card)}
 card.onpointerenter=e=>{
  if(f.id==='joia'||e.pointerType!=='mouse'||reduced.matches||dlg.open)return;
  delay=setTimeout(()=>{
   if(!card.matches(':hover')||dlg.open)return;
   const v=document.createElement('video'),poster=card.querySelector('.poster');
   v.muted=true;v.playsInline=true;v.setAttribute('aria-hidden','true');
   v.src=url(f.id+'.mp4');poster.append(v);
   v.onloadedmetadata=()=>{v.currentTime=[13.04,10.05,.35,17.3,.28,0,4.1,.2,8.6,11.2][i]};
   v.onseeked=()=>{if(v.isConnected)tryPlay(v)};
   v.onplaying=()=>poster.classList.add('active');
   v.ontimeupdate=()=>{if(v.currentTime>[17.5,15.95,5,22.7,5.6,0,11.9,5.9,15.95,14.6][i])cancel()}
  },300)
 };
 card.onpointerleave=cancel;
 card.onclick=()=>{cancel();openMovie(i)}
});
const headings=[
 ['author','Duracell × Red Bull','Collab autoral independente','Criei a Edição Longa Duração, uma lata de Red Bull com a identidade visual da Duracell. Desenhei a embalagem e escrevi dois comerciais em que a energia do produto muda o rumo da história.'],
 ['mais','Mais Delivery','Produção completa','Três comerciais, três imprevistos e um entregador que sempre chega a tempo. Assinei a produção dos filmes e criei esta versão do mascote da Mais Delivery.']
];
headings.forEach(([group,title,label,lead])=>{
 const section=document.createElement('div');section.className='groupTitle';section.dataset.group=group;
 section.innerHTML='<div><span class="eyebrow">'+label+'</span><h3>'+title+'</h3></div><p>'+lead+'</p>';
 $('.grid').insertBefore(section,$$('.project')[allFilms.indexOf(groups[group][0])])
});
$$('[data-cat]').forEach(button=>button.onclick=()=>{
 const cat=button.dataset.cat;
 cards=groups[cat]||allFilms;
 $('#filmCount').textContent=String(cards.length).padStart(2,'0');
 $$('.card').forEach((card,i)=>{const hide=!cards.includes(allFilms[i]);card.parentElement.hidden=hide;if(hide)stopPreview(card)});
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b===button));
 $$('.groupTitle').forEach(block=>block.hidden=cat!=='all'&&cat!==block.dataset.group)
});
$$('[data-view]').forEach(b=>b.onclick=()=>{
 $$('.card').forEach(stopPreview);
 $('.grid').classList.toggle('compact',b.dataset.view==='list');
 $$('[data-view]').forEach(v=>v.setAttribute('aria-pressed',v===b))
 history.replaceState(null,'',b.dataset.view==='list'?'#lista':'#filmes')
});
const hint='Selecione um quadro para pausar o filme nessa cena.';
const localFile=location.protocol==='file:';
const linkLabel=localFile?'Copiar link local':'Copiar link';
const movieHash=f=>'#filme/'+f.id;
let linkTimer;
function offer(f){
 clearTimeout(linkTimer);
 $('#linkField').hidden=true;
 $('#filmLink span').textContent=linkLabel;
 $('#filmLink').title=localFile?'Este link funciona apenas neste computador':'Copiar link direto do filme';
 const ref=new URL(movieHash(f),location.href).href;
 $('#linkField').value=ref;
 const body='Olá, William!\n\nGostei do filme “'+f.nome+'” e gostaria de pedir um orçamento.'+(localFile?'':'\n'+ref)+'\n\nMinha ideia é ';
 $('#quote').href='mailto:'+$('.address a').textContent+'?subject='+encodeURIComponent('Orçamento | '+f.nome)+'&body='+encodeURIComponent(body)
}
$('#quote').onclick=()=>film.pause();
$('#filmLink').onclick=async()=>{
 const field=$('#linkField'),value=field.value;
 try{
  await navigator.clipboard.writeText(value);
  if(field.value!==value)return;
  $('#filmLink span').textContent=localFile?'Link local copiado':'Link copiado';
  linkTimer=setTimeout(()=>$('#filmLink span').textContent=linkLabel,2400)
 }catch{
  field.hidden=false;field.focus();field.select()
 }
};
function selectScene(n){
 const f=filmes[current],second=f.quadros[n]/f.fps;
 film.pause();film.currentTime=second+0.002;
 $$('.strip button').forEach((button,i)=>button.setAttribute('aria-pressed',i===n));
 $('#stamp').textContent='00:'+String(Math.floor(second)).padStart(2,'0')+':'+String(f.quadros[n]%f.fps).padStart(2,'0');
 $('#note').textContent=f.cenas[n][1]||f.cenas[n][0];
 if(innerWidth<=1000 && $('.screen').getBoundingClientRect().top<55)dlg.scrollTop=0
}
function openMovie(index,start=0){
 current=index;const f=filmes[index];
 film.pause();
 dlg.classList.toggle('reelMode',!f);dlg.classList.toggle('portrait',index>=2&&f.id!=='abalone');
 $('#position').textContent=f?'Filme '+(cards.indexOf(index)+1)+' de '+cards.length:'Showreel 2026';
 $('#title').textContent=f?f.nome:'Showreel 2026';
 film.setAttribute('aria-label',$('#title').textContent);
 if(f){
  offer(f);
  dlg.classList.toggle('withProcess',Boolean(processos[f.id]));
  if(location.hash!==movieHash(f)){
   const state={movie:true};
   if(dlg.open)history.replaceState(history.state,'',movieHash(f));
   else history.pushState(state,'',movieHash(f))
  }
  $('#client').textContent=f.marca+' · '+f.tipo;
  $('#plot').textContent=f.texto;$('#filmProcess').hidden=!processos[f.id];
  $('#stamp').textContent='';
  $('#note').textContent=hint;
  $('.strip').replaceChildren();
  f.cenas.forEach(([nome],j)=>{
   const b=document.createElement('button');b.title=nome;b.setAttribute('aria-label','Ver cena '+(j+1)+', '+nome);
   b.setAttribute('aria-pressed',false);
   const img=document.createElement('img');img.src=url(f.id+j+'.jpg');img.alt='';b.append(img);
   b.onclick=()=>selectScene(j);
   $('.strip').append(b)
  })
 }
 film.poster=url(f?f.id+f.capa+'.jpg':'capa.jpg');
 film.src=url(f?f.id+'.mp4':'reel.mp4');
 if(!dlg.open){returnFocus=document.activeElement;dlg.showModal()}
 dlg.scrollTop=0;
 if(start) film.currentTime=start;
 tryPlay(film)
}
film.onplay=()=>{if(current>=0 && $('.strip button[aria-pressed=true]')){
 $$('.strip button').forEach(b=>b.setAttribute('aria-pressed',false));$('#stamp').textContent='';
 $('#note').textContent=hint
}};
function move(step){if(current>=0)openMovie(cards[(cards.indexOf(current)+step+cards.length)%cards.length])}
$('#forward').onclick=()=>move(1);
$('#prev').onclick=()=>move(-1);
$('#dismiss').onclick=()=>dlg.close();
dlg.onclose=()=>{
 if(dlg.open)return;
 film.pause();film.removeAttribute('src');film.removeAttribute('poster');film.load();
 if(current>=0 && location.hash===movieHash(filmes[current])){
  if(history.state?.movie)history.back();
  else history.replaceState(null,'','#filmes')
 }
 returnFocus?.focus({preventScroll:true});
};
let timer;
$('#copy').onclick=async()=>{
 const email=$('.address a').textContent;
 try{await navigator.clipboard.writeText(email);$('output').textContent='E-mail copiado.'}
 catch{const range=document.createRange();range.selectNodeContents($('.address a'));getSelection().removeAllRanges();getSelection().addRange(range);$('output').textContent='E-mail selecionado. Use o comando de copiar.'}
 clearTimeout(timer);timer=setTimeout(()=>$('output').textContent='',3200)
};


const work=$('#atelier'),zoom=$('#photo');
let workIndex=0,step=0;
function showProcess(index){
 workIndex=index;
 if(dlg.open)film.pause();$$('.card').forEach(stopPreview);
 $('#workTitle').textContent=filmes[index].nome;
 $('.steps').replaceChildren();
 processos[filmes[index].id].forEach(([name],k)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>stage(k);$('.steps').append(b)
 });
 work.showModal();stage(0);
}
$('#filmProcess').onclick=()=>showProcess(current);
$('#backWork').onclick=()=>work.close();
work.onclose=()=>{$$('.board video').forEach(v=>v.pause());};
$('#beforeStage').onclick=()=>stage(step-1);
$('#afterStage').onclick=()=>stage(step+1);
$('#backPhoto').onclick=()=>zoom.close();
$('#enlarge').onclick=()=>{zoom.classList.toggle('wide');zoom.scrollLeft=(zoom.scrollWidth-zoom.clientWidth)/2;zoom.scrollTop=(zoom.scrollHeight-zoom.clientHeight)/2};
function stage(n){
 const steps=processos[filmes[workIndex].id];
 step=(n+steps.length)%steps.length;
 const [key,title,body,sec,mode,images,origin]=steps[step];$('#enterPark').hidden=workIndex!==1||!['Pista 3D','Câmera'].includes(key);
 $$('.steps button').forEach((b,i)=>b.setAttribute('aria-pressed',i===step));
 $('#stageNo').textContent=origin+' · '+(step+1)+' de '+steps.length;
 $('#stageTitle').textContent=title;$('#stageBody').textContent=body;
 $('#afterStage').innerHTML=(step===steps.length-1?'Voltar à primeira':'Próxima etapa')+icon('next');
 const board=$('.board');
 board.replaceChildren();board.className='board '+mode;
 for(const [file,alt] of images){
  const fig=document.createElement('figure'),label=document.createElement('figcaption');
  label.textContent=alt;
  if(file.endsWith('.mp4')){
   const v=document.createElement('video');v.controls=true;v.playsInline=true;v.muted=true;v.loop=true;
   v.src=url(file);v.setAttribute('aria-label',alt);
   fig.append(v);if(!reduced.matches)tryPlay(v)
  }else{
   const b=document.createElement('button'),pic=document.createElement('img');pic.src=url(file+'.jpg');pic.alt=alt;
   b.append(pic);b.insertAdjacentHTML('beforeend',icon('expand'));b.setAttribute('aria-label','Ampliar '+alt);
   b.onclick=()=>{const z=$('#enlarge img');z.src=pic.src;z.alt=alt;zoom.classList.remove('wide');zoom.showModal();zoom.scrollTop=0;zoom.scrollLeft=0};
   fig.append(b)
  }
  fig.append(label);board.append(fig)
 }
 $('#result').onclick=()=>{
  const i=workIndex;
  work.close();
  if(dlg.open){
   film.currentTime=sec;tryPlay(film);dlg.scrollTop=0;film.focus({preventScroll:true})
  }else openMovie(i,sec)
 };
 work.scrollTop=0
}

$('#enterPark').onclick=()=>{
 work.close();if(dlg.open)dlg.close();
 setTimeout(()=>{$('#estudio').scrollIntoView();$('#park').focus({preventScroll:true})},45)
};
function followMovieLink(){
 if(location.hash==='#lista'&&!$('.grid').classList.contains('compact')){
  $('[data-view=list]').click();
  $('#filmes').scrollIntoView({behavior:'instant'})
 }
 const i=filmes.findIndex(f=>movieHash(f)===location.hash);
 if(zoom.open)zoom.close();
 if(work.open)work.close();
 if(i>=0){
  if(!dlg.open||i!==current)chooseMovie(i)
 }else if(dlg.open)dlg.close()
}
window.addEventListener('hashchange',followMovieLink);
if(location.hash==='#lista'||location.hash.startsWith('#filme/')){
 $('#filmes').scrollIntoView({behavior:'instant'});
 followMovieLink()
}

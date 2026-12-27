'use strict';
const el=id=>document.getElementById(id);
const ui=(tag,label,css='')=>Object.assign(document.createElement(tag),{textContent:label,className:css});
function button(text,act,css=''){
  const b=ui('button',text,css);
  b.onclick=act;
  return b;
}
const key='math-every-day-v1';
function localDay(){
  const now=new Date();
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
}
const day=localDay();
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&localDay()!==day)location.reload();
});
const names=['Primeros pasos','Conecta ideas','Grandes desafíos'];
let progress={days:[],done:{},step:{}}, list, levels, current, index, locked;
const done=r=>Object.hasOwn(progress.done,r.id);
const finished=n=>levels[n-1].every(done);
const unlocked=()=>{const i=levels.findIndex(group=>!group.every(done));return i<0?levels.length:i+1};
const available=r=>r.nivel<=unlocked()||done(r)||!!progress.step[r.id];
const firstPending=()=>list.find(r=>!done(r));
function levelInfo(){
  const group=levels[current.nivel-1],count=group.filter(done).length;
  el('badge').textContent='Nivel '+current.nivel;
  el('levelname').textContent=names[current.nivel-1];
  el('meter').replaceChildren(...group.map(r=>ui('i','',done(r)?'complete':'')));
  el('level').setAttribute('aria-label','Nivel '+current.nivel+' · '+names[current.nivel-1]+'. '+count+' de '+group.length+' retos completados. Ver niveles');
}
let mode='bloques', modelStep=0, models=[], hinted=false, resolved=false;
function draw(hint=false,solved=false){
  hinted=hint;
  resolved=solved;
  models=bloques.vistas(current.id,index);
  modelStep=solved?models.length-1:hint?Math.min(models.length-1,Math.max(modelStep,1)):0;
  paintModel();
}
function paintModel(){
  const use=mode==='bloques'&&models.length>0;
  el('models').hidden=!models.length;
  el('walk').hidden=!use;
  el('drawing').classList.toggle('blocks',use);
  el('useBlocks').setAttribute('aria-pressed',String(use));
  el('useScene').setAttribute('aria-pressed',String(!use));
  if(use){
    const [image,message]=models[modelStep];
    document.querySelector('article').style.setProperty('--wash','#e5f1e9');
    el('drawing').innerHTML=bloques.imagen(image);
    el('instruction').textContent=message;
    el('dots').replaceChildren(...models.map((_,k)=>ui('i','',k===modelStep?'active':'')));
    el('back').disabled=modelStep===0;
    el('forward').disabled=modelStep===models.length-1;
    el('forward').setAttribute('aria-label','Paso siguiente del dibujo, actual '+(modelStep+1)+' de '+models.length);
  }else if(['caramelos','galletas','cromos'].includes(current.id))ilustrarReparto(current.id,index,hinted,resolved);
  else if(current.id==='tren')ilustrarTren();
  else ilustrar(current.id);
}
el('back').onclick=()=>{if(modelStep>0){modelStep--;paintModel()}};
el('forward').onclick=()=>{if(modelStep+1<models.length){modelStep++;paintModel()}};
el('useBlocks').onclick=()=>{mode='bloques';paintModel()};
el('useScene').onclick=()=>{mode='dibujo';paintModel()};
el('legend').onclick=()=>{
  const info=[['Unidad','1 cubito','1'],['Decena','10 cubitos','10'],['Centena','10 barras','100'],['Millar','10 placas','1000']];
  el('pieceList').replaceChildren(...info.map(([title,description,number],i)=>{
    const item=ui('div',''),label=ui('div','');
    item.innerHTML=bloques.mini(i);
    label.append(ui('strong',title),ui('span',description));
    item.append(label,ui('b',number));
    return item;
  }));
  el('pieces').showModal();
};
el('exitPieces').onclick=el('returnGame').onclick=()=>el('pieces').close();
try {
  const stored=JSON.parse(localStorage.getItem(key));
  if(stored?.done && stored.step && Array.isArray(stored.days)) progress=stored;
} catch {}
function save(){
  try{localStorage.setItem(key,JSON.stringify(progress))}
  catch{el('alert').hidden=false;el('alert').textContent='El navegador no permite guardar tu progreso. Puedes seguir practicando durante esta sesión.'}
}
function streak(){
  const days=new Set(progress.days);
  let end=days.has(day)?day:day-1, count=0;
  while(days.has(end--)) count++;
  el('streak').innerHTML='<svg width="21" height="24" viewBox="0 0 24 28" aria-hidden="true"><path d="M11 1C12 9 2 10 2 17a10 10 0 0020 0c0-3-1-6-4-9 0 3-1 4-2 4C17 6 14 3 11 1" fill="#ee8037"/><path d="M12 14c0 4-5 5-4 9 1 4 8 4 9-1 0-3-3-6-5-8" fill="#ffd669"/></svg>'+count;
  el('streak').setAttribute('aria-label','Racha de '+count+(count===1?' día':' días'));
}
function feedback(title,text,retry=false){
  const f=el('feedback');
  f.className=retry?'try':'';
  f.replaceChildren(ui('strong',title),document.createTextNode(text));
}
function reveal(){
  const actions=el('actions');
  if(actions.getBoundingClientRect().bottom>innerHeight-15)actions.scrollIntoView({block:'end'});
}
function advance(){
  if(index===current.pasos.length-1){summary();return}
  index++;
  showStep(true);
}
function select(b,option){
  if(locked)return;
  const actions=el('actions');
  draw(true,!!option.correcta);
  b.disabled=true;
  b.firstChild.textContent=option.correcta?'✓':'×';
  if(!option.correcta){
    b.classList.add('wrong');
    feedback('Revisa esta idea',option.error+' Prueba otra opción.',true);
    actions.replaceChildren();
  }else{
    locked=true;
    b.classList.add('right');
    for(const choice of el('answers').children)choice.disabled=true;
    feedback('¡Buen razonamiento!',current.pasos[index].explicacion);
    const last=index===current.pasos.length-1;
    if(last){
      const before=unlocked(),pending=firstPending();
      progress.done[current.id]=day;
      if(unlocked()>before)el('feedback').append(ui('span','★ Has desbloqueado el nivel '+unlocked(),'award'));
      else if(pending&&!firstPending())el('feedback').append(ui('span','★ ¡Has completado todos los niveles!','award'));
      levelInfo();
      delete progress.step[current.id];
      if(!progress.days.includes(day))progress.days.push(day);
      streak();
    }else progress.step[current.id]=index+1;
    progress.last=current.id;
    save();
    actions.replaceChildren(button(last?'Ver lo aprendido →':'Siguiente paso →',advance,'primary'));
  }
  reveal();
}
function showStep(focus){
  const step=current.pasos[index];
  el('problem').textContent=step.situacion||current.situacion;
  draw();
  locked=false;
  el('stage').textContent='Paso '+(index+1)+' de '+current.pasos.length;
  el('steps').replaceChildren(...current.pasos.map((_,k)=>ui('i','',k<=index?'filled':'')));
  el('question').textContent=step.pregunta;
  el('answers').replaceChildren(...step.opciones.map((opt,i)=>{
    const b=button('',()=>select(b,opt),'answer');
    b.append(ui('b',String.fromCharCode(65+i)),ui('span',opt.texto));
    return b;
  }));
  el('feedback').replaceChildren();
  const hint=button('Ver una pista',()=>{
    draw(true);
    feedback('Una pista',step.pista);
    hint.remove();
    reveal();
  });
  hint.insertAdjacentHTML('afterbegin','<svg width="19" height="21" viewBox="0 0 22 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="M8 17c0-4-4-4-4-9a7 7 0 1114 0c0 5-4 5-4 9H8zm1 4h4M9 8q0-2 2-2"/></svg>');
  el('actions').replaceChildren(hint);
  if(focus){
    el('question').focus({preventScroll:true});
    if(innerWidth<=790)document.querySelector('article').scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
  }
}
function summary(){
  el('stage').textContent='✓ Reto completado';
  el('question').textContent='¿Qué idea te llevas hoy?';
  el('answers').replaceChildren();
  feedback(current.tema,current.aprendizaje);
  const next=firstPending();
  if(!next)el('feedback').append(ui('span','★ Has completado los '+levels.length+' niveles. ¡Puedes volver a practicar cuando quieras!','award'));
  else if(finished(current.nivel)&&next.nivel>current.nivel)el('feedback').append(ui('span','★ Nivel '+current.nivel+' superado. Ya puedes jugar a «'+names[next.nivel-1]+'».','award'));
  const label=!next?'Ver mis niveles':next.nivel>current.nivel?'Ir al nivel '+next.nivel+' →':'Siguiente reto →';
  el('actions').replaceChildren(button('Repetir',()=>loadChallenge(current,true)),button(label,next?()=>loadChallenge(next):library,'primary'));
  el('question').focus({preventScroll:true});
  reveal();
}
function loadChallenge(r,reset=false){
  if(!available(r))return;
  current=r;
  index=reset?0:(progress.step[r.id]||0);
  if(!r.pasos[index])index=0;
  if(reset)delete progress.step[r.id];
  progress.last=r.id;
  save();
  levelInfo();
  const group=levels[r.nivel-1];
  el('title').textContent=r.titulo;
  el('day').textContent='Reto '+(group.indexOf(r)+1)+' de '+group.length;
  el('topic').textContent=r.tema;
  showStep(false);
  window.scrollTo(0,0);
}
function library(){
  el('stats').textContent=list.filter(done).length+' de '+list.length+' retos completados';
  const box=el('catalog');
  box.replaceChildren();
  levels.forEach((group,k)=>{
    const closed=k+1>unlocked();
    const title=ui('div',(k+1)+' · '+names[k],'group'+(closed?' locked':''));
    const count=group.filter(done).length;
    title.append(ui('span',closed?'Completa el nivel '+k:count+' de '+group.length));
    box.append(title);
    for(const [i,r] of group.entries()){
      const b=button('',()=>{el('library').close();loadChallenge(r,done(r)&&!progress.step[r.id])},(done(r)?'done ':'')+(current===r?'current':''));
      b.disabled=!available(r);
      const num=ui('b',done(r)?'✓':String(i+1));
      if(b.disabled)num.innerHTML='<svg width="17" height="19" viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="8" width="14" height="10" rx="3"/><path d="M5 8V6a4 4 0 1 1 8 0v2"/></svg>';
      b.append(num,ui('div',r.titulo),ui('span',b.disabled?'':progress.step[r.id]?'Continuar':done(r)?'Repetir':'→'));
      box.append(b);
    }
  });
  el('library').showModal();
  el('library').scrollTop=0;
}
function offlineStatus(message,ready=false){
  el('offline').textContent=message;
  el('offline').classList.toggle('ready',ready);
}
async function offline(){
  if(window.retosLocales){offlineStatus('Copia sin conexión',true);return}
  const fallback=()=>offlineStatus('Modo sin conexión no disponible');
  if(!('serviceWorker' in navigator)){fallback();return}
  const sw=navigator.serviceWorker;
  let checking=0;
  function verify(){
    const id=++checking;
    const timer=setTimeout(()=>{if(checking===id)fallback()},12000);
    sw.ready.then(registration=>{
      if(checking!==id||!registration.active)return;
      const channel=new MessageChannel();
      channel.port1.onmessage=event=>{
        clearTimeout(timer);
        channel.port1.close();
        if(checking!==id)return;
        if(event.data)offlineStatus('Listo sin conexión',true);
        else fallback();
      };
      registration.active.postMessage('check-offline',[channel.port2]);
    });
  }
  sw.addEventListener('controllerchange',verify);
  try{
    if(sw.controller)verify();
    await sw.register('./sw.js',{updateViaCache:'none'});
    verify();
  }catch{if(!sw.controller)fallback()}
}
async function start(){
  el('open').disabled=true;
  try{
    list=window.retosLocales||await fetch('./retos.json',{cache:'no-cache'}).then(r=>r.json());
    levels=names.map((_,i)=>list.filter(r=>r.nivel===i+1));
    streak();
    el('game').hidden=false;
    document.querySelector('.overview').hidden=false;
    const last=list.find(r=>progress.last===r.id&&available(r)&&(!done(r)||progress.step[r.id]));
    const daily=list[day%list.length];
    loadChallenge(last||firstPending()||daily);
    el('open').disabled=false;
    el('open').onclick=library;
    el('level').onclick=library;
    el('close').onclick=()=>el('library').close();
    offline();
  }catch(err){
    el('alert').hidden=false;
    el('alert').textContent=location.protocol==='file:'?'Abre la versión local Math Every Day.html en la carpeta principal.':'No se han podido cargar los retos. Comprueba tu conexión y vuelve a intentarlo.';
    el('game').hidden=true;
    console.error(err);
  }finally{el('loading').hidden=true}
}
start();

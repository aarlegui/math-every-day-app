'use strict';
const el=id=>document.getElementById(id);
const ui=(tag,label,css='')=>Object.assign(document.createElement(tag),{textContent:label,className:css});
function button(text,act,css=''){
  const b=ui('button',text,css);
  b.onclick=act;
  return b;
}
// El fragmento de la URL no se envía al servidor de GitHub Pages.
const profileSlot='math-every-day-perfil-v1';
const publishable='sb_publishable_w9GFVw07GsvRCKWeUF4twQ_IjqrcD-r';
const endpoint='https://afolyzsihqzuijijqgwf.supabase.co/rest/v1/rpc/med_sync';
let profile=null, syncing=false, queued=false, retryTimer, key='math-every-day-v1';
function syncStatus(text){
  el('sync').textContent=text;
}
function remember(){
  try{localStorage.setItem(key,JSON.stringify(progress))}
  catch{el('alert').hidden=false;el('alert').textContent='El navegador no permite guardar tu progreso. Puedes seguir practicando durante esta sesión.'}
}
function save(){
  remember();
  if(profile)syncProgress();
}
function mergeProgress(other){
  const plan=other.plan;
  if(plan&&(plan.nivel>progress.plan.nivel||plan.nivel===progress.plan.nivel&&plan.fecha>progress.plan.fecha)){
    progress.plan=plan;
    progress.step={...other.step};
  }
  for(const [id,date] of Object.entries(other.done)){
    progress.done[id]=Math.max(progress.done[id]||0,date);
    if(!other.step[id])delete progress.step[id];
  }
  for(const id of Object.keys(other.step))if(!Object.hasOwn(progress.done,id))progress.step[id]=1;
  progress.days=[...new Set([...progress.days,...other.days])].sort((a,b)=>a-b);
  if(other.last&&progress.step[other.last]&&!progress.step[progress.last])progress.last=other.last;
  remember();
}
async function syncProgress(){
  if(!profile)return;
  if(!publishable){syncStatus('Solo en este dispositivo');return}
  if(syncing){queued=true;return}
  clearTimeout(retryTimer);
  if(!navigator.onLine){syncStatus('Pendiente de conexión');return}
  syncing=true;
  syncStatus('Sincronizando…');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4500);
  try{
    const response=await fetch(endpoint,{method:'POST',cache:'no-store',credentials:'omit',
      redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,
      headers:{apikey:publishable,'Content-Type':'application/json'},
      body:JSON.stringify({p_token:profile.token,p_data:progress})});
    if(!response.ok)throw Error();
    const remote=await response.json();
    if(!remote){
      syncStatus('Enlace no válido · Solo local');
      el('alert').hidden=false;
      el('alert').textContent='Este enlace ya no funciona. Pide uno nuevo para guardar tu avance en otros dispositivos.';
      return;
    }
    mergeProgress(remote);
    if(current){
      streak();
      levelInfo();
    }
    syncStatus('Sincronizado');
  }catch{
    syncStatus('Pendiente · Reintentar');
    retryTimer=setTimeout(syncProgress,30000);
  }finally{
    clearTimeout(timer);
    syncing=false;
    if(queued){queued=false;syncProgress()}
  }
}
async function openProfile(){
  if(window.retosLocales)return;
  const fragment=new URLSearchParams(location.hash.slice(1));
  const incoming=fragment.has('p');
  let account;
  if(incoming){
    account={token:fragment.get('p'),name:fragment.get('nombre')};
    history.replaceState(null,'',location.pathname+location.search);
  }else{
    try{account=JSON.parse(localStorage.getItem(profileSlot))}catch{}
  }
  if(!account&&!incoming)return;
  if(!/^[A-Za-z0-9_-]{43}$/.test(account?.token||'')){
    el('alert').hidden=false;
    el('alert').textContent='Enlace incompleto. Abre de nuevo el enlace personal.';
    return;
  }
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(account.token));
  key+=':'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  profile=account;
  try{localStorage.setItem(profileSlot,JSON.stringify(account))}catch{}
  el('profile').hidden=false;
  el('player').textContent=String(account.name||'Perfil').slice(0,32);
  el('sync').onclick=async()=>{
    await syncProgress();
    if(current&&!locked&&!el('answers').hidden)loadChallenge(enCurso());
  };
  el('logout').onclick=()=>{
    try{localStorage.removeItem(profileSlot)}catch{}
    location.reload();
  };
  window.addEventListener('online',syncProgress);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncProgress()});
}
window.addEventListener('hashchange',()=>{
  if(new URLSearchParams(location.hash.slice(1)).has('p'))location.reload();
});
window.addEventListener('storage',event=>{
  if(event.key===profileSlot&&event.newValue!==JSON.stringify(profile))location.reload();
});

function localDay(){
  const now=new Date();
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
}
const day=localDay();
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&localDay()!==day)location.reload();
});
const meta=5;
let names=[],progress={days:[],done:{},step:{}}, list,levels,current,index,locked;
const blankPlan=()=>({nivel:1,racha:0,turno:0,paso:0,fallo:false,fin:false,fecha:0});
const unlocked=()=>progress.plan.nivel;
const available=r=>r.nivel<=unlocked();
const enCurso=()=>levels[unlocked()-1][progress.plan.turno%25];
const entrenando=()=>!progress.plan.fin&&current===enCurso();
function actualizarPlan(){
  progress.plan.fecha=Math.max(Date.now(),progress.plan.fecha+1);
}
function levelInfo(){
  const p=progress.plan;
  const bien=current.nivel<p.nivel||p.fin?meta:current.nivel===p.nivel?p.racha:0;
  el('badge').textContent='Nivel '+current.nivel+' de '+levels.length;
  el('levelname').textContent=names[current.nivel-1];
  el('meter').replaceChildren(...Array.from({length:meta},(_,i)=>ui('i','',i<bien?'complete':'')));
  el('level').setAttribute('aria-label','Nivel '+current.nivel+'. '+bien+' de '+meta+' problemas seguidos sin fallos. Ver niveles');
}
let mode='bloques',modelStep=0;
function draw(hint=false){
  modelStep=hint?1:0;
  paintModel();
}
function paintModel(){
  const use=mode==='bloques';
  const [image,message]=bloques.vistas(current,index,use?null:current.icono)[modelStep];
  el('models').hidden=false;
  el('walk').hidden=false;
  el('drawing').classList.add('blocks');
  el('useBlocks').setAttribute('aria-pressed',String(use));
  el('useScene').setAttribute('aria-pressed',String(!use));
  document.querySelector('article').style.setProperty('--wash','#e5f1e9');
  el('drawing').innerHTML=image;
  el('instruction').textContent=index===1&&modelStep===0?current.pasos[0].resultado:message;
  el('dots').replaceChildren(...[0,1].map(k=>ui('i','',k===modelStep?'active':'')));
  el('back').disabled=modelStep===0;
  el('forward').disabled=modelStep===1;
  el('back').setAttribute('aria-label','Ver los datos');
  el('forward').setAttribute('aria-label','Ver el dibujo con la pista');
}
el('back').onclick=()=>draw(false);
el('forward').onclick=()=>draw(true);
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
  el('answers').hidden=false;
  f.replaceChildren(ui('strong',title),document.createTextNode(text));
}
function explain(option){
  const step=current.pasos[index], ok=!!option.correcta;
  feedback(ok?'¡Buen razonamiento!':'Mira esta pista',ok?step.explicacion:option.error,!ok);
  const f=el('feedback');
  f.classList.add('explained');
  const diagram=bloques.explicar(current,index,ok,mode==='bloques'?null:current.icono);
  if(diagram){
    const panel=ui('figure','','reason');
    const chart=ui('div','');
    chart.innerHTML=diagram.svg;
    chart.setAttribute('role','img');
    chart.setAttribute('aria-label',diagram.alt);
    panel.append(chart,ui('figcaption',diagram.resultado));
    f.firstChild.after(panel);
  }
  el('answers').hidden=true;
}
function reveal(){
  const actions=el('actions');
  const f=el('feedback');
  if(f.classList.contains('explained')){
    const head=el('question');
    head.focus({preventScroll:true});
    if(actions.getBoundingClientRect().bottom>innerHeight-15 || head.getBoundingClientRect().top<0)
      head.scrollIntoView({block:'start'});
  }else if(actions.getBoundingClientRect().bottom>innerHeight-15)actions.scrollIntoView({block:'end'});
}
function advance(){
  index++;
  showStep(true);
}
function select(b,option){
  if(locked)return;
  const actions=el('actions');
  draw(true);
  b.disabled=true;
  b.firstChild.textContent=option.correcta?'✓':'×';
  if(!option.correcta){
    if(entrenando()){
      progress.plan.fallo=true;
      progress.plan.racha=0;
      actualizarPlan();
      levelInfo();
      save();
    }
    b.classList.add('wrong');
    explain(option);
    actions.replaceChildren(button('Volver a intentarlo',()=>{
      el('feedback').replaceChildren();
      el('feedback').className='';
      el('answers').hidden=false;
      actions.replaceChildren();
      el('question').focus({preventScroll:true});
      el('question').scrollIntoView({block:'start'});
    },'primary'));
  }else{
    locked=true;
    b.classList.add('right');
    for(const choice of el('answers').children)choice.disabled=true;
    explain(option);
    const last=index===current.pasos.length-1;
    if(last)complete();
    else{
      if(entrenando()){
        progress.step[current.id]=1;
        progress.plan.paso=1;
        actualizarPlan();
      }
      actions.replaceChildren(button('Ir al paso 2 →',advance,'primary'));
    }
    if(entrenando()||last)progress.last=current.id;
    save();
  }
  reveal();
}
function showStep(focus){
  const step=current.pasos[index];
  el('problem').textContent=current.situacion;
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
  el('answers').hidden=false;
  el('feedback').replaceChildren();
  el('feedback').className='';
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
function complete(){
  const p=progress.plan;
  const practice=!entrenando();
  const award=text=>el('feedback').append(ui('span',text,'award'));
  progress.done[current.id]=day;
  delete progress.step[current.id];
  if(!progress.days.includes(day))progress.days.push(day);
  if(!practice){
    p.paso=0;
    p.turno++;
    if(!p.fallo)p.racha++;
    if(p.racha===meta){
      if(p.nivel===levels.length){
        p.fin=true;
        award('★ ¡Lo has conseguido! Has superado los 20 niveles.');
      }else{
        p.nivel++;
        p.racha=0;
        p.turno=0;
        award('★ ¡Vas muy bien! Has resuelto 5 seguidos sin fallar. Subes al nivel '+p.nivel+'.');
      }
    }else if(p.fallo){
      award('¡Ya te sale! Practicamos otro parecido en este nivel.');
    }else{
      award('¡Muy bien! Llevas '+p.racha+' de 5 seguidos sin fallar.');
    }
    p.fallo=false;
    actualizarPlan();
  }else award('¡Buen repaso!');
  levelInfo();
  streak();
  const next=p.fin?null:enCurso();
  const label=p.fin?'Ver mis niveles':practice?'Volver a mi nivel':next.nivel>current.nivel?'Empezar el nivel '+next.nivel+' →':'Otro problema →';
  el('actions').replaceChildren(button(label,()=>next?loadChallenge(next):library(),'primary'));
}
function loadChallenge(r){
  if(!available(r))return;
  current=r;
  index=entrenando()?progress.plan.paso:0;
  levelInfo();
  el('title').textContent=r.titulo;
  el('day').textContent=entrenando()?'Problema '+(progress.plan.turno%25+1):'Repaso';
  el('topic').textContent=r.tema;
  showStep(false);
  window.scrollTo(0,0);
}
function library(){
  const p=progress.plan;
  el('stats').textContent=p.fin?'¡Has superado todos los niveles!':'Nivel '+p.nivel+' de 20 · '+p.racha+' de 5 seguidos sin fallar';
  const box=el('catalog');
  box.replaceChildren();
  levels.forEach((group,k)=>{
    const n=k+1,passed=n<p.nivel||p.fin,closed=n>p.nivel;
    const b=button('',()=>{
      el('library').close();
      const review=group.find(r=>!progress.done[r.id])||group[day%group.length];
      loadChallenge(passed?review:enCurso());
    },passed?'done':closed?'':'current');
    b.disabled=closed;
    b.append(ui('b',n),ui('div',names[k]),ui('span',closed?'Bloqueado':passed?'Repasar':'Continuar'));
    box.append(b);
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
  const updating=!!sw.controller;
  sw.addEventListener('controllerchange',()=>{
    if(updating){location.reload();return}
    verify();
  });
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
    if(!list[0].inicio){offline();throw Error('Catálogo antiguo')}
    names=[...new Map(list.map(r=>[r.nivel,r.tema])).values()];
    levels=names.map((_,i)=>list.filter(r=>r.nivel===i+1));
    await openProfile();
    try{
      const stored=JSON.parse(localStorage.getItem(key));
      if(stored?.done && stored.step && Array.isArray(stored.days))progress=stored;
    }catch{}
    if(!progress.plan)progress.plan=blankPlan();
    await syncProgress();
    document.querySelector('#library small').textContent='Cada nivel tiene 25 problemas. Para subir, resuelve 5 seguidos sin fallar en ninguno de los dos pasos. Si fallas, puedes volver a intentarlo.';
    streak();
    el('game').hidden=false;
    document.querySelector('.overview').hidden=false;
    loadChallenge(progress.plan.fin?list[day%list.length]:enCurso());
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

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
// Antes del mapa se avanzaba en orden. Conserva los niveles ya superados.
function planesDe(datos){
  const p=datos.plan||blankPlan();
  const planes={...datos.planes,[p.nivel]:p};
  if(!datos.planes){
    for(let n=1;n<p.nivel;n++)planes[n]={...blankPlan(n),racha:meta,fin:true,turno:meta};
  }
  return planes;
}
function mergeProgress(other){
  const anterior=progress.plan;
  for(const [n,p] of Object.entries(planesDe(other))){
    const local=progress.planes[n];
    const ultima=!local||p.fecha>local.fecha?p:local;
    if(local?.fin||p.fin)ultima.fin=true;
    progress.planes[n]=ultima;
  }
  const activo=other.plan?.fecha>anterior.fecha?other.plan.nivel:anterior.nivel;
  progress.plan=progress.planes[activo];
  for(const [id,date] of Object.entries(other.done)){
    progress.done[id]=Math.max(progress.done[id]||0,date);
    if(!other.step[id])delete progress.step[id];
  }
  for(const id of Object.keys(other.step))if(!Object.hasOwn(progress.done,id))progress.step[id]=1;
  progress.days=[...new Set([...progress.days,...other.days])].sort((a,b)=>a-b);
  if(other.last&&progress.step[other.last]&&!progress.step[progress.last])progress.last=other.last;
  remember();
  if(current&&!prueba&&progress.plan!==anterior){
    loadChallenge(enCurso());
    if(el('library').open)renderMap();
  }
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
  el('sync').onclick=syncProgress;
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
const blankPlan=(nivel=1)=>({nivel,racha:0,turno:0,paso:0,fallo:false,fin:false,fecha:0});
function enCurso(){
  const p=progress.plan,grupo=levels[p.nivel-1];
  return grupo[p.turno%grupo.length];
}
function actualizarPlan(){
  progress.plan.fecha=Math.max(Date.now(),...Object.values(progress.planes).map(p=>p.fecha+1));
}
function elegirNivel(n){
  if(!levels[n-1])return;
  progress.plan=progress.planes[n]??=blankPlan(n);
  actualizarPlan();
  loadChallenge(enCurso());
  save();
}
function goalText(p){
  if(p.fin)return '¡Nivel superado! Puedes seguir practicando o elegir otro en el mapa.';
  const faltan=meta-p.racha;
  const destino=p.nivel===levels.length?'completar el último nivel':'subir al nivel '+(p.nivel+1);
  if(p.fallo)return 'La cuenta vuelve a empezar con el próximo problema. Sigues en el nivel '+p.nivel+'.';
  if(p.racha===0)return 'Resuelve '+meta+' problemas seguidos sin fallar para '+destino+'.';
  if(faltan===1)return '¡Solo te falta 1 problema para '+destino+'!';
  return 'Te faltan '+faltan+' problemas para '+destino+'.';
}
function levelInfo(){
  el('testExit').hidden=!prueba;
  if(prueba){
    const n=prueba.historial.length;
    el('badge').textContent='Prueba de nivel';
    el('levelname').textContent='';
    el('level').setAttribute('aria-label','Prueba de nivel. Abrir mapa');
    el('count').textContent=n+' de '+longitudPrueba;
    el('remaining').textContent=n===longitudPrueba?'¡Prueba terminada!':'Esta prueba no cambia tu progreso.';
    el('meter').replaceChildren(...Array.from({length:longitudPrueba},(_,i)=>ui('i','',i<n?'complete':'')));
    return;
  }
  const p=progress.plan;
  const bien=p.fin?meta:p.racha;
  const objetivo=goalText(p);
  el('badge').textContent='Nivel '+current.nivel+' de '+levels.length;
  el('levelname').textContent=names[current.nivel-1];
  const contador=bien+' de '+meta;
  if(el('count').textContent!==contador)el('count').textContent=contador;
  if(el('remaining').textContent!==objetivo)el('remaining').textContent=objetivo;
  el('meter').replaceChildren(...Array.from({length:meta},(_,i)=>ui('i','',i<bien?'complete':'')));
  el('level').setAttribute('aria-label','Nivel '+current.nivel+'. '+names[current.nivel-1]+'. Abrir mapa de niveles');
}
let mode='dibujo',eleccion=null;
function ilustrarReto(){
  const use=mode==='bloques';
  document.querySelector('.models-top').hidden=!current.inicio.some(([,n])=>typeof n==='number');
  el('useBlocks').setAttribute('aria-pressed',String(use));
  el('useScene').setAttribute('aria-pressed',String(!use));
  el('drawing').innerHTML=bloques.grafico(current.inicio,use?null:current.icono);
  el('drawing').setAttribute('aria-label',bloques.descripcion(current.inicio));
  if(locked&&document.querySelector('.reason div'))document.querySelector('.reason div').innerHTML=bloques.grafico(current.dibujo,use?null:current.icono,true);
}
el('useBlocks').onclick=()=>{mode='bloques';ilustrarReto()};
el('useScene').onclick=()=>{mode='dibujo';ilustrarReto()};
el('legend').onclick=()=>{
  pausar();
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
// Milisegundos de práctica activa. Se guardan cinco valores por problema:
// primera respuesta, hasta acertar, intentos, razonamiento e intentos de razonamiento.
const nuevaMedicion=()=>[0,0,0,0,0];
let tiempos=nuevaMedicion(),inicio=null;
function pausar(){
  if(inicio===null)return;
  const pos=index===0?1:3;
  tiempos[pos]=Math.min(86400000,tiempos[pos]+Math.max(0,Math.round(performance.now()-inicio)));
  inicio=null;
}
function reanudar(){
  if(inicio===null&&current&&!locked&&!document.hidden&&!el('library').open&&!el('pieces').open&&!el('history').open)
    inicio=performance.now();
}
function suspender(){
  if(inicio===null)return;
  pausar();
  if(!prueba&&tiempos.some((v,i)=>v!==(progress.plan.t?.[i]||0))){
    progress.plan.t=tiempos.slice();
    // Una pausa local no debe sustituir una partida más reciente de otro teléfono.
    remember();
  }
}
document.addEventListener('visibilitychange',()=>document.hidden?suspender():reanudar());
window.addEventListener('pagehide',suspender);
window.addEventListener('pageshow',reanudar);
for(const id of ['pieces','library','history'])el(id).addEventListener('close',reanudar);
function duracion(ms){
  if(ms<1000)return '<1 s';
  const s=Math.round(ms/1000);
  return s<60?s+' s':Math.floor(s/60)+' min'+(s%60?' '+s%60+' s':'');
}
function intentos(n){return n+(n===1?' intento':' intentos')}
function ultimos(p){
  return String(p.hist||'').split('|').filter(Boolean).slice(-5).map(s=>s.split(',').map(Number));
}
function resumen(t){
  const panel=ui('div','','times');
  panel.append(ui('span','Respuesta · '+duracion(t[1])+' · '+intentos(t[2])),
               ui('span','Razonamiento · '+duracion(t[3])+' · '+intentos(t[4])));
  if(t[2]>1)panel.append(ui('span','Primer intento en '+duracion(t[0])));
  return panel;
}
el('showTimes').onclick=()=>{
  pausar();
  const p=progress.plan,datos=ultimos(p),box=el('records');
  el('timeTitle').textContent='Mis tiempos · Nivel '+p.nivel;
  box.replaceChildren();
  if(!datos.length)box.append(ui('p','Cuando termines un problema de este nivel, verás aquí tus tiempos.'));
  datos.forEach((t,i)=>{
    const j=(p.turno-datos.length+i)%25,r=levels[p.nivel-1][j];
    if(!r)return;
    const linea=ui('div','','record');
    linea.append(ui('strong','Problema '+(j+1)+' · '+r.titulo),ui('p',r.situacion),resumen(t));
    box.prepend(linea);
  });
  el('history').showModal();
  el('history').scrollTop=0;
};
el('exitTimes').onclick=()=>el('history').close();

function guardarEleccion(){
  if(prueba)return;
  const p=progress.plan;
  p.paso=index;
  p.t=tiempos.slice();
  if(index===1){
    p.eleccion=eleccion;
    progress.step[current.id]=1;
  }else{
    delete p.eleccion;
    delete progress.step[current.id];
  }
  progress.last=current.id;
  actualizarPlan();
  save();
}
function enfocar(elemento){
  elemento.focus({preventScroll:true});
  if(innerWidth<=790)document.querySelector('article').scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
}
function elegirRespuesta(i){
  if(locked||index!==0)return;
  pausar();
  const opcion=current.pasos[0].opciones[i],bien=!!opcion.correcta;
  tiempos[2]=Math.min(9999,tiempos[2]+1);
  if(tiempos[2]===1)tiempos[0]=tiempos[1];
  const b=el('answers').children[i];
  b.className='answer '+(bien?'correct':'incorrect');
  b.disabled=true;
  const aviso=el('verdict');
  aviso.hidden=false;
  aviso.className=bien?'ok':'retry';
  if(!bien){
    aviso.textContent=opcion.texto+' no es correcto. Prueba otra opción.';
    if(!prueba){
      progress.plan.fallo=true;
      progress.plan.racha=0;
      guardarEleccion();
      levelInfo();
    }
    aviso.scrollIntoView({block:'nearest'});
    reanudar();
    return;
  }
  locked=true;
  eleccion=i;
  index=1;
  guardarEleccion();
  for(const item of el('answers').children)item.disabled=true;
  aviso.textContent='¡Correcto! '+opcion.texto+' · '+duracion(tiempos[1])+' · '+intentos(tiempos[2]);
  el('clue').hidden=true;
  const avanzar=button('Explica por qué →',()=>showStep(true),'primary');
  el('actions').replaceChildren(avanzar);
  avanzar.focus({preventScroll:true});
  avanzar.scrollIntoView({block:'nearest'});
}
function showStep(focus){
  el('verdict').hidden=true;
  locked=false;
  const razon=index===1;
  const [pregunta,metodo]=current.pasos;
  el('game').className=razon?'thinking':'picking';
  el('problem').textContent=current.situacion;
  el('prompt').textContent=pregunta.pregunta;
  el('question').textContent=razon?metodo.pregunta:'Elige tu respuesta';
  el('first').setAttribute('aria-current',razon?'false':'step');
  el('second').setAttribute('aria-current',razon?'step':'false');
  el('selected').hidden=!razon;
  el('choice').textContent=razon?pregunta.opciones[eleccion].texto:'';
  el('answers').hidden=false;
  el('answers').className=razon?'methods':current.nivel===19?'numbers orders':'numbers';
  el('answers').replaceChildren(...current.pasos[index].opciones.map((opt,i)=>{
    const b=button('',()=>razon?calificar(i):elegirRespuesta(i),'answer');
    if(razon)b.append(ui('b',String.fromCharCode(65+i)));
    b.append(ui('span',opt.texto));
    return b;
  }));
  el('feedback').replaceChildren();
  el('feedback').className='';
  el('actions').replaceChildren();
  el('clue').hidden=true;
  if(!prueba){
    const hint=button('Ver una pista',()=>{
      el('clue').textContent=current.pista;
      el('clue').hidden=false;
      hint.remove();
      el('clue').scrollIntoView({block:'nearest'});
    },'hint');
    el('actions').append(hint);
  }
  ilustrarReto();
  if(focus)enfocar(el('question'));
  reanudar();
}
function mostrarSolucion(respuesta,razon){
  const r=!!razon.correcta;
  const titulo=r?'¡Bien pensado!':'¡Resultado correcto! Revisa el porqué.';
  el('game').className='solved';
  el('answers').hidden=true;
  el('selected').hidden=true;
  el('clue').hidden=true;
  el('question').textContent=titulo;
  const feedback=el('feedback');
  feedback.className=r?'explained':'explained try';
  const marks=ui('div','','marks');
  marks.append(ui('span','✓ Tu respuesta · '+respuesta.texto,'yes'),
               ui('span',(r?'✓ ':'✕ ')+'Tu idea · '+razon.texto,r?'yes':'no'));
  const panel=ui('figure','','reason'),chart=ui('div','');
  chart.innerHTML=bloques.grafico(current.dibujo,mode==='bloques'?null:current.icono,true);
  chart.setAttribute('role','img');
  chart.setAttribute('aria-label',bloques.descripcion(current.dibujo));
  panel.append(chart,ui('figcaption',current.resultado));
  feedback.replaceChildren(marks,panel,ui('p',current.explicacion),resumen(tiempos));
}
function calificar(i){
  if(locked||index!==1)return;
  locked=true;
  pausar();
  tiempos[4]=Math.min(9999,tiempos[4]+1);
  const respuesta=current.pasos[0].opciones[eleccion],razon=current.pasos[1].opciones[i];
  const bien=!!respuesta.correcta&&!!razon.correcta;
  mostrarSolucion(respuesta,razon);
  if(prueba)responderPrueba(bien&&tiempos[2]===1);
  else if(bien){
    delete progress.plan.eleccion;
    complete();
    save();
  }else{
    progress.plan.fallo=true;
    progress.plan.racha=0;
    guardarEleccion();
    levelInfo();
    el('actions').replaceChildren(button('Volver a elegir el porqué',()=>showStep(true),'primary'));
  }
  el('question').focus({preventScroll:true});
  if(innerWidth<=790)el('question').scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
}
function complete(){
  const p=progress.plan;
  progress.done[current.id]=day;
  delete progress.step[current.id];
  if(!progress.days.includes(day))progress.days.push(day);
  p.paso=0;
  p.hist=[...ultimos(p),tiempos].slice(-5).map(t=>t.join(',')).join('|');
  delete p.t;
  p.turno++;
  const fallo=p.fallo;
  p.fallo=false;
  if(!fallo)p.racha=p.racha%meta+1;
  const logrado=p.racha===meta;
  if(logrado)p.fin=true;
  actualizarPlan();
  levelInfo();
  streak();

  const siguiente=()=>loadChallenge(enCurso());
  const actions=el('actions');
  const award=text=>el('feedback').append(ui('span',text,'award'));
  if(logrado&&p.nivel<levels.length){
    const destino=p.nivel+1;
    award('★ ¡Vas muy bien! Has resuelto '+meta+' problemas seguidos sin fallar. ¿Quieres subir al nivel '+destino+'?');
    actions.replaceChildren(button('Seguir aquí',siguiente,'stay'),
      button('Subir al nivel '+destino+' →',()=>elegirNivel(destino),'primary'));
    return;
  }
  if(logrado){
    const todos=levels.every((_,i)=>progress.planes[i+1]?.fin);
    award(todos?'★ ¡Has superado los '+levels.length+' niveles!':'★ ¡Has superado el último nivel!');
    actions.replaceChildren(button('Seguir aquí',siguiente,'stay'),button('Ver el mapa',library,'primary'));
    return;
  }
  if(p.fin)award('¡Buen repaso! Ya has superado este nivel.');
  else if(fallo)award('¡Ya te sale! La cuenta empieza de nuevo con el próximo problema.');
  else award('¡Muy bien! '+goalText(p));
  actions.replaceChildren(button('Otro problema →',siguiente,'primary'));
}
function loadChallenge(r){
  current=r;
  const p=progress.plan;
  // La edición anterior no comprobaba la primera respuesta antes de avanzar.
  const medida=Array.isArray(p.t)&&p.t.length===5&&p.t.every(v=>Number.isInteger(v)&&v>=0);
  tiempos=medida?p.t.slice():nuevaMedicion();
  inicio=null;
  eleccion=medida&&p.paso===1&&Number.isInteger(p.eleccion)&&r.pasos[0].opciones[p.eleccion]?.correcta?p.eleccion:null;
  index=eleccion===null?0:1;
  if(!index){p.paso=0;delete p.eleccion}
  levelInfo();
  el('title').textContent=r.titulo;
  el('day').textContent='Problema '+(levels[r.nivel-1].indexOf(r)+1);
  el('topic').textContent=r.tema;
  showStep(false);
  window.scrollTo(0,0);
}
// La prueba usa problemas del catálogo sin escribir en la partida del alumno.
const longitudPrueba=6;
let prueba=null;
function estimar(historial){
  // Cada corte separa los niveles dominados de los pendientes. Se elige el
  // punto medio de los cortes que mejor explican las respuestas observadas.
  let minimo=Infinity,cortes=[];
  for(let corte=0;corte<=levels.length;corte++){
    const errores=historial.filter(r=>(r.nivel<=corte)!==r.acierto).length;
    if(errores<minimo){minimo=errores;cortes=[]}
    if(errores===minimo)cortes.push(corte);
  }
  return Math.round((cortes[0]+cortes[cortes.length-1])/2);
}
function empezarPrueba(){
  el('library').close();
  prueba={historial:[],usados:new Set(),resultado:null};
  problemaPrueba();
}
function problemaPrueba(){
  const {historial,usados}=prueba;
  const anterior=historial[historial.length-1];
  const nivel=anterior?Math.max(1,Math.min(levels.length,anterior.nivel+4,estimar(historial))):3;
  const pool=levels[nivel-1].filter(r=>!usados.has(r.id)&&r!==enCurso());
  inicio=null;
  tiempos=nuevaMedicion();
  current=pool[Math.floor(Math.random()*pool.length)];
  usados.add(current.id);
  index=0;
  eleccion=null;
  el('title').textContent=current.titulo;
  el('day').textContent='Problema '+(historial.length+1)+' de '+longitudPrueba;
  el('topic').textContent=current.tema;
  levelInfo();
  showStep(false);
  window.scrollTo(0,0);
}
function cerrarPrueba(){
  prueba=null;
  loadChallenge(enCurso());
}
function responderPrueba(bien){
  const h=prueba.historial;
  h.push({nivel:current.nivel,acierto:bien});
  const final=h.length===longitudPrueba;
  if(final)prueba.resultado=Math.min(levels.length,estimar(h)+1);
  levelInfo();
  el('actions').replaceChildren(button(final?'Ver mi nivel →':'Siguiente problema →',final?resultadoPrueba:problemaPrueba,'primary'));
}
function resultadoPrueba(){
  const n=prueba.resultado,aciertos=prueba.historial.filter(r=>r.acierto).length;
  cerrarPrueba();
  library();
  el('stats').textContent='Te recomendamos el nivel '+n+' · '+names[n-1];
  el('mapTotal').textContent='Has resuelto '+aciertos+' de '+longitudPrueba+' problemas. Sigues en el nivel '+progress.plan.nivel+' hasta que elijas otro.';
  el('catalog').children[n-1].classList.add('recommended');
  const aceptar=el('assessment');
  aceptar.textContent='Empezar en el nivel '+n+' →';
  aceptar.onclick=()=>{el('library').close();elegirNivel(n)};
  aceptar.focus();
}
el('testExit').onclick=cerrarPrueba;
const titulosMapa={
  'Multiplica y reparte':'Multiplica y reparte','Busca el grupo':'Grupos',
  'Lo que sobra':'Sobras','Suben y bajan':'El tren','Leer el reloj':'El reloj',
  'Que quepan todos':'¿Caben?','Precio de uno':'Precios','Ir hacia atrás':'Volver atrás',
  'Ordenar pistas':'Ordenar','Combinar pistas':'Dos pistas'
};
function renderMap(){
  const pruebaBtn=el('assessment');
  pruebaBtn.replaceChildren(ui('strong','Prueba de nivel'),ui('span',longitudPrueba+' problemas →'));
  pruebaBtn.hidden=!!prueba;
  el('showTimes').hidden=!!prueba;
  pruebaBtn.onclick=empezarPrueba;
  const p=progress.plan;
  const total=Object.values(progress.planes).filter(v=>v.fin).length;
  el('stats').textContent='Estás en el nivel '+p.nivel+' · '+names[p.nivel-1];
  el('mapTotal').textContent=total+' de '+levels.length+' niveles superados';
  const box=el('catalog');
  box.replaceChildren();
  names.forEach((name,k)=>{
    const n=k+1,estado=progress.planes[n],activo=n===p.nivel;
    const row=Math.floor(k/4),col=row%2?4-k%4:k%4+1;
    const b=button('',()=>{
      el('library').close();
      if(prueba)cerrarPrueba();
      if(!activo)elegirNivel(n);
    },'stop'+(activo?' current':'')+(estado?.fin?' done':''));
    b.style.gridRow=String(row+1);
    b.style.gridColumn=String(col);
    const status=estado?.fin?'Superado':(estado?.racha||0)+' de '+meta+' problemas seguidos';
    b.setAttribute('aria-label','Nivel '+n+'. '+name+'. '+status);
    b.title=name;
    if(activo)b.setAttribute('aria-current','step');
    b.append(ui('b',n),ui('span',titulosMapa[name]||name));
    box.append(b);
  });
}
function library(){
  suspender();
  renderMap();
  pausar();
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
    if(list[0].id!=='m1-1'||!list[0].dibujo||list[0].pasos[0].opciones.length!==6){offline();throw Error('Catálogo antiguo')}
    names=[...new Map(list.map(r=>[r.nivel,r.tema])).values()];
    levels=names.map((_,i)=>list.filter(r=>r.nivel===i+1));
    await openProfile();
    try{
      const stored=JSON.parse(localStorage.getItem(key));
      if(stored?.done && stored.step && Array.isArray(stored.days))progress=stored;
    }catch{}
    if(!progress.plan)progress.plan=blankPlan();
    progress.planes=planesDe(progress);
    await syncProgress();
    streak();
    el('game').hidden=false;
    document.querySelector('.overview').hidden=false;
    loadChallenge(enCurso());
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

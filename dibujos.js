// Ilustraciones locales. Ningún recurso externo es necesario durante los retos.
function ilustrar(id) {
  const serie=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const sombra='<ellipse cx="225" cy="219" rx="152" ry="14" fill="#203832" opacity=".095"/>';
  function huerto(){
    const poste=(x,y)=>`<path transform="translate(${x} ${y})" d="M-4 0v-34l4-7 5 7V0L0 3Z" fill="#f7c687"/><path transform="translate(${x} ${y})" d="M0 3v-37l5 0V0Z" fill="#b26c38"/>`;
    const cerca=(x,y,dx,dy,n)=>`<path d="M${x} ${y-25}l${dx} ${dy}m0 14l${-dx} ${-dy}" fill="none" stroke="#ae6633" stroke-width="8"/><path d="M${x} ${y-27}l${dx} ${dy}m0 14l${-dx} ${-dy}" fill="none" stroke="#eaa55e" stroke-width="5"/>`+serie(n,i=>poste(x+dx*i/n,y+dy*i/n));
    const arbol=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="3" rx="31" ry="9" fill="#1f7357" opacity=".15"/><path d="M0 0V-69" stroke="#7f5739" stroke-width="8"/><path d="M0-136C-24-137-65-32 0-29C65-32 23-137 0-136" fill="#268364"/><path d="M0-136C-22-137-54-44-11-41Q8-42 0-136" fill="#62ac64"/><path d="M0-20V-90m0 36-15-17m15 8 12-16" fill="none" stroke="#185843" stroke-width="4" stroke-linecap="round"/></g>`;
    const planta=(x,y,k)=>`<g transform="translate(${x} ${y})"><ellipse rx="11" ry="4" fill="#73442b" opacity=".45"/><path d="M0 0Q-20-1-17-15Q-5-16 0 0M0 0Q-12-17 0-23Q10-20 0 0" fill="#80b843"/><path d="M0 0Q2-17 16-14Q17 1 0 0" fill="#27724c"/>${k?'<circle cy="-6" r="5" fill="#fa7344"/><circle cx="-8" cy="-9" r="4" fill="#ffad48"/>':''}</g>`;
    return `<circle cx="320" cy="49" r="34" fill="#ffd06b"/><path d="M110 38h84a17 17 0 0 0-20-12 24 24 0 0 0-46 2q-16-4-18 10M277 74h95q-4-15-23-12-15-32-43 0-20-3-29 12" fill="white" opacity=".88"/>
    <path d="M10 150Q39 117 128 102L335 75Q399 77 444 146L293 246 163 246Z" fill="#cde6bb"/>
    ${arbol(64,139,.92)}${arbol(386,137,.8)}${arbol(418,155,.51)}
    <path d="M38 146L188 73 410 161 261 244Z" fill="#50804e" opacity=".25"/>
    <path d="M38 136v13l216 94 151-75v-13Z" fill="#73944e"/><path d="M254 243v-13l151-75v13Z" fill="#447453"/>
    <path d="M38 136L189 63 405 155 254 230Z" fill="#a8d165"/>
    <path d="M79 136L190 83 364 156 253 210Z" fill="#a5643d"/>
    ${serie(4,i=>`<path d="M${95+i*27} ${130-i*13}l170 73" stroke="#c88951" stroke-width="16"/>`)}
    ${cerca(62,136,128,-62,6)}${cerca(190,74,192,81,8)}
    ${serie(4,j=>serie(6,i=>planta(187+27*i-27*j,98+11.6*i+13*j,(i+j)%3===1)))}
    ${cerca(62,136,192,82,8)}${cerca(254,218,128,-63,6)}${poste(382,155)}
    ${[[29,168],[56,185],[92,190],[140,216],[368,207],[399,183],[423,190]].map(([x,y])=>`<g transform="translate(${x},${y})"><path d="M-6 0l5 6 6-11M0 6v-11" fill="none" stroke="#599e5a" stroke-width="3"/><circle cy="-6" r="4" fill="#f3a53c"/></g>`).join('')}`;
  }
  const dados=()=>sombra+serie(2,i=>`<g transform="translate(${i?297:148} ${i?137:114}) rotate(${i?12:-12})"><rect x="-68" y="-55" width="136" height="136" rx="26" fill="${i?'#274579':'#145044'}"/><rect x="-68" y="-68" width="136" height="136" rx="26" fill="${i?'#4f80db':'#26936c'}"/>${(i?[[-35,35],[35,-35]]:[[-35,-35],[35,35],[0,0],[-35,35],[35,-35]]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#fffdf4"/>`).join('')}</g>`);
  const mochila=()=>sombra+`<g stroke="#253f3e" stroke-width="6"><rect x="177" y="14" width="61" height="48" rx="18" fill="none"/><rect x="114" y="44" width="187" height="174" rx="37" fill="#186551"/><rect x="135" y="37" width="155" height="181" rx="42" fill="#389b79"/><path d="M135 94h155" /><rect x="155" y="129" width="116" height="72" rx="17" fill="#ffbb53"/><path d="M156 151h112m-20 0v18M192 62h41" stroke-linecap="round"/></g>
  <g transform="translate(311,72) rotate(17)"><path d="M0 0Q-71-86-42 12" stroke="#304934" stroke-width="4" fill="none"/><path d="M-42 35L-12 0H14L44 35V113H-42Z" fill="#ff8854"/><circle cy="17" r="6" fill="#ffebd8"/><text y="84" text-anchor="middle" fill="#193d35" font-size="52" font-weight="800">%</text></g>`;
  const ruta=()=>sombra+`<circle cx="284" cy="54" r="40" fill="#ffce69"/><path d="M0 195L118 47 231 178 332 78 450 195" fill="#bfdabb"/><path d="M76 100L118 47 157 92 124 79 105 100 98 87Z" fill="white"/>
  <g fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="#1d4541" stroke-width="10"><circle cx="121" cy="160" r="59"/><circle cx="325" cy="160" r="59"/></g><path d="M121 160L179 80 207 160H121M207 160L291 80H179L169 56M325 160L277 46" stroke="#eb6b32" stroke-width="11"/><path d="M152 55h38m86-10h33m-103 115 14 23h15" stroke="#163e34" stroke-width="10"/><circle cx="207" cy="160" r="13" stroke="#163e34" stroke-width="6"/></g>`;
  const cajas=()=>sombra+['Manzanas','Mezcla','Peras'].map((v,i)=>`<g transform="translate(${16+i*142},${i===1?56:95})"><rect width="130" height="120" rx="10" fill="#bd743d"/><rect width="130" height="109" rx="10" fill="#e9a454"/><path d="M0 26h130" stroke="#a35536" stroke-width="5"/><rect x="10" y="46" width="110" height="41" rx="5" fill="#fffbeb"/><text x="65" y="73" text-anchor="middle" fill="#213831" font-weight="700" font-size="19">${v}</text></g>`).join('');
  const art={huertos:['#e1f0e5',huerto],precios:['#ffebd8',mochila],dados:['#e4eefb',dados],ruta:['#e1f2ef',ruta],cajas:['#faebd9',cajas]};
  const [color,draw]=art[id]||['#e6f3ed',()=>'<text x="225" y="165" text-anchor="middle" font-size="145" fill="#165948">?</text>'];
  document.querySelector('article').style.setProperty('--wash',color);
  document.getElementById('drawing').innerHTML='<svg viewBox="0 0 450 256" xmlns="http://www.w3.org/2000/svg">'+draw()+'</svg>';
}

// Los objetos cuentan la historia. Solo se agrupan después de pedir una pista o acertar.
function ilustrarReparto(id,paso,ayuda,resuelto){
  const zona=document.getElementById('drawing');
  const paleta=['#ed6556','#32887d','#9960cf','#ed9435'];
  const dulce=i=>`<g transform="rotate(${i%2===0?-12:12})" fill="${paleta[i%4]}">
    <ellipse cx="0" cy="13" rx="18" ry="3" fill="#744123" opacity=".1"/>
    <path d="M-12 0L-26-10-24-2-27 5-23 10Z M12 0L26-10 24-2 27 5 23 10Z"/>
    <rect x="-16" y="-12" width="32" height="24" rx="11"/>
    <path d="M-10 10L0-12H6L-4 12H-7ZM0 12L10-10Q13-8 14-6L6 12Z" fill="#fff7df"/>
    <path d="M-15 3Q-5 11 15 1Q14 12 4 12H-5Q-12 12-15 3" fill="#392233" opacity=".13"/>
    <path d="M-12-4Q-10-8-6-8" stroke="white" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>`;
  const galleta=i=>`<g transform="rotate(${i*37})"><circle cy="2" r="20" fill="#ad632c"/><circle r="19" fill="#f1b659"/><circle r="16" fill="#ffce7c"/>
      <path d="M-9-7l5-3 2 6-6 2M7-12l4 5-5 2-3-4M-2 4l5-3 1 6-5 1M9 7l4-6-5-1M-11 5l4 2-1 5-6-5" fill="#75422e"/></g>`;
  const cromo=i=>`<g transform="rotate(${i%2?3:-3})"><rect x="-17" y="-19" width="34" height="41" fill="#9cb6cd" rx="5"/><rect x="-17" y="-21" width="34" height="40" fill="white" rx="5"/><rect x="-14" y="-18" width="28" height="34" fill="${paleta[i%4]}" rx="3"/><path d="M0-12L3-5 11-4 6 2 7 10 0 6-7 10-6 2-11-4-3-5Z" fill="#fff4ce"/></g>`;
  const [fondo,total,cols,draw]=id==='caramelos'?['#fce9d6',paso===2?12:24,paso===2?3:6,dulce]:id==='galletas'?['#faeacc',14,7,galleta]:['#e0ecfa',paso===2?30:20,5,cromo];
  document.querySelector('article').style.setProperty('--wash',fondo);
  const filas=total/cols, ancho=Math.min(61,400/cols),alto=Math.min(48,224/filas);
  const x0=225-ancho*cols/2, y0=125-alto*filas/2;
  let svg='';
  const grupos=ayuda||resuelto||paso===1;
  if(grupos&&id!=='galletas'){
    const vertical=id==='cromos';
    for(let i=0;i<(vertical?cols:filas);i++){
      const elegido=(resuelto||paso===1)&&(vertical?(paso===2?i>=2:i<2):i>0);
      svg+=`<rect x="${x0+(vertical?i*ancho:0)+2}" y="${y0+(vertical?0:i*alto)+2}" width="${(vertical?ancho:ancho*cols)-4}" height="${(vertical?alto*filas:alto)-4}" rx="13" fill="${elegido?'#ffd18b':'#ffffffa6'}" stroke="${elegido?'#bf7131':'#fff'}" stroke-width="1.6"/>`;
    }
  }
  for(let i=0;i<total;i++){
    let x=x0+(i%cols+.5)*ancho, y=y0+(Math.floor(i/cols)+.5)*alto;
    if(grupos&&id==='galletas'){
      const tam=paso===2?3:4;
      x=i<12?155+(i%tam-(tam-1)/2)*54:362;
      y=i<12?125+(Math.floor(i/tam)-(12/tam-1)/2)*53:95+54*(i-12);
      if(i===12)svg+='<path d="M300 47v155" stroke="#ac703b" stroke-dasharray="5 7" stroke-width="3"/>';
    }
    svg+=`<g transform="translate(${x} ${y}) scale(${Math.min(1,alto/45)})">${draw(i)}</g>`;
  }
  zona.innerHTML='<svg viewBox="0 0 450 256" xmlns="http://www.w3.org/2000/svg">'+svg+'</svg>';
}
function ilustrarTren(){
  document.querySelector('article').style.setProperty('--wash','#dfeff5');
  const ventanas=[70,127,184,241,298].map(x=>`<rect x="${x}" y="108" width="43" height="36" rx="8" fill="#22576a"/><path d="M${x+20} 109l-14 33h10l15-33" fill="#ffffff30"/>`).join('');
  document.getElementById('drawing').innerHTML=`<svg viewBox="0 0 450 256" xmlns="http://www.w3.org/2000/svg">
  <circle cx="330" cy="58" r="40" fill="#ffc259"/><path d="M0 150L100 55 230 164 304 88 453 173V228H0Z" fill="#92bbaa"/>
  <path d="M0 170L149 95 248 172 392 100 450 142V235H0Z" fill="#669780"/>
  <path d="M0 196H450V256H0Z" fill="#b5d6ac"/><path d="M0 213H450" stroke-width="7" stroke="#44685d"/>
  <g fill="#1a403c"><circle cx="100" cy="191" r="19"/><circle cx="149" cy="191" r="19"/><circle cx="293" cy="191" r="19"/><circle cx="342" cy="191" r="19"/></g>
  <path d="M34 190V106Q34 83 58 83H329Q367 83 410 154Q427 190 392 190Z" fill="#fffef3"/>
  <path d="M347 106H377L404 144H365Z" fill="#22576a"/>${ventanas}
  <path d="M34 156H411Q423 190 392 190H34Z" fill="#e16845"/><rect x="370" y="164" width="28" height="10" rx="5" fill="#fff1ac"/></svg>`;
}

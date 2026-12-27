'use strict';
// Proyección oblicua. Una barra tiene diez divisiones y una placa tiene diez filas.
const bloques=(()=>{
  const tonos=[
    ['#ffdb42','#fff195','#e29a12','#ab730c'],
    ['#4ab767','#93df89','#218953','#126442'],
    ['#4396eb','#87cfff','#2865bd','#164887'],
    ['#ed5549','#ff9984','#b62c36','#8f202c']
  ];
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function pieza(tipo){
    const [frente,tapa,lado,borde]=tonos[tipo];
    const w=tipo?10:1, h=tipo>=2?10:1, d=tipo===3?10:1;
    const x=d*.35,y=d*.30;
    return `<g stroke="${borde}" stroke-width=".045" stroke-linejoin="round">
      <path d="M0 0L${x} ${-y}h${w}L${w} 0Z" fill="${tapa}"/>
      <path d="M${w} 0l${x} ${-y}v${h}l${-x} ${y}Z" fill="${lado}"/>
      <rect width="${w}" height="${h}" fill="${frente}"/>
      <path d="M.065 ${h-.05}V.065H${w-.055}" stroke="white" opacity=".56" stroke-width=".07" fill="none"/>
      <path fill="none" d="${rep(w-1,i=>'M'+(i+1)+' '+h+'V0l'+x+' '+(-y))}${rep(h-1,i=>'M0 '+(i+1)+'h'+w+'l'+x+' '+(-y))}${rep(d-1,i=>'M'+((i+1)*.35)+' '+(-(i+1)*.30)+'h'+w+'v'+h)}"/>
    </g>`;
  }
  function ficha(tipo,x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})">${pieza(tipo)}</g>`;
  }
  function svg(w,h,contenido){
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${contenido}</svg>`;
  }
  const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const texto=(x,y,t,s,c='#153f35')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+s+'" font-weight="700" fill="'+c+'">'+escape(t)+'</text>';
  const caja=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="'+c+'"/>';
  const tonosGrupo={si:'#d5f3df',no:'#ffe3d7',otro:'#ffeac9',hueco:'#fdf2da'};
  function unidad(x,y,s,t,icon){
    if(t==='hueco')return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="4" fill="white" stroke="#a86424" stroke-dasharray="4 3" stroke-width="2"/>';
    const marca=t==='no'?'<path d="M'+x+' '+(y+s)+'l'+s+' '+(-s)+'" stroke="#a43724" stroke-linecap="round" stroke-width="3"/>':'';
    // Una sola huella por pata. El emoji habitual incluye dos huellas.
    if(icon==='🐾')return `<g transform="translate(${x} ${y}) scale(${s/32})" fill="#65503e">
      <ellipse cx="6" cy="13" rx="3" ry="4.5"/><ellipse cx="12.5" cy="7" rx="3" ry="4.5"/>
      <ellipse cx="20" cy="7" rx="3" ry="4.5"/><ellipse cx="26" cy="13" rx="3" ry="4.5"/>
      <path d="M6 24Q16 3 26 24Q28 31 20 29Q16 27 12 29Q4 31 6 24"/></g>`+marca;
    if(icon==='triciclo')return `<g transform="translate(${x} ${y}) scale(${s/32})" fill="none" stroke-width="2.5">
      <path d="M5 22L18 12L25 22M11 24L18 12M15 7H21L25 22M8 14H15" stroke="#bf4e17"/>
      <g stroke="#26483d"><circle cx="5" cy="22" r="3.5"/><circle cx="12" cy="25" r="4"/><circle cx="25" cy="22" r="6"/></g></g>`;
    return (icon?texto(x+s/2,y+s*.84,icon,s*.9):ficha(0,x,y+s*.23,s*.74))+marca;
  }
  // Las filas y columnas conservan el tamaño de las piezas para poder comparar.
  function grafico(paneles,icon,solucion=false){
    const filas=paneles[0][0]==='Arriba'||paneles[0][0]==='Ana'&&typeof paneles[0][1]==='number';
    const total=paneles.length,w=400,h=178;
    const mw=filas?390:w/total-6;
    const max=Math.max(1,...paneles.map(p=>typeof p[1]==='number'?p[1]:0));
    const cols=filas?max:max===4&&total<6?2:Math.min(max,Math.max(2,Math.min(total===1?10:total===2?5:3,Math.ceil(Math.sqrt(max*mw/93)))));
    const s=filas?Math.min(43,252/cols):Math.min(46,(mw-7)/cols,100/Math.ceil(max/cols));
    const contenido=paneles.map(([nombre,n,t],i)=>{
      const x=filas?5:3+i*(mw+6),y=filas?5+i*86:5,cx=x+mw/2;
      const fondo=caja(x,y,mw,filas?80:168,tonosGrupo[t]||'#fffaf0');
      const titulo=texto(filas?53:cx,filas?y+46:32,nombre,filas?19:Math.min(20,(mw-6)/(nombre.length*.56)));
      if(typeof n==='string')return fondo+titulo+texto(cx,108,n,Math.min(34,(mw-10)/(n.length*.59)),t==='si'?'#106246':'#244f70');
      const x0=filas?101:cx-Math.min(n,cols)*s/2;
      const y0=filas?y+40-s/2:90-Math.ceil(n/cols)*s/2;
      const simbolo=icon&&({Gallinas:"🐔",Conejos:"🐇",Bicis:"🚲",Triciclos:"triciclo"}[nombre]||icon);
      const piezas=rep(n,j=>unidad(x0+(j%cols)*s,y0+Math.floor(j/cols)*s,s*.88,t,simbolo));
      const cifra=solucion?texto(filas?371:cx,filas?y+48:164,n,23,t==='no'?'#a43724':'#12664b'):'';
      return fondo+titulo+piezas+cifra;
    }).join('');
    return svg(w,h,contenido);
  }
  function descripcion(paneles){
    return paneles.map(([nombre,n,t])=>nombre+' · '+n+(t==='no'?' que se apartan':'')).join('. ');
  }
  function mini(i){
    const scale=[26,8,4,3][i],width=[1.35,10.35,10.35,13.5][i],h=[1,1,10,10][i];
    return svg(96,58,ficha(i,(96-width*scale)/2,29-(h-(i===3?3:.3))*scale/2,scale));
  }
  return {grafico,descripcion,mini};
})();

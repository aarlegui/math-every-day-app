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
  const etiqueta=(x,y,t)=>`<text x="${x}" y="${y}" font-size="17" font-weight="650" fill="#233e36" text-anchor="middle">${t}</text>`;
  // Cada elemento es una pieza física que se puede contar.
  function cantidad(n){
    const c=Math.floor(n/100),d=Math.floor(n%100/10),u=n%10;
    const dx=c?11.2:0,ux=dx+(d?11.2:0);
    const w=ux+(u?Math.min(u,5)*1.65-.3:-.85);
    const h=Math.max(c?10:0,d?1+(d-1)*1.58:0,u?(u>5?2.85:1):0);
    const s=Math.min(25,399/w,151/h);
    return `<g transform="translate(${(436-w*s)/2} ${(180-h*s)/2+4}) scale(${s})">`+
      (c?ficha(2,0,0,1):'')+
      rep(d,i=>ficha(1,dx,(h-1-(d-1)*1.58)/2+i*1.58,1))+
      rep(u,i=>ficha(0,ux+1.65*(i%5),(h-(u>5?2.85:1))/2+Math.floor(i/5)*1.85,1))+'</g>';
  }
  function filas(n,cols,x,y,s,sep=1.57){
    return rep(n,i=>ficha(0,x+(i%cols)*s*sep,y+Math.floor(i/cols)*s*sep,s));
  }
  function sueltas(n){
    const cols=n===12?6:n===14?7:Math.min(n,10);
    const f=Math.ceil(n/cols),s=Math.min(26,394/(cols*1.58),146/(f*1.68));
    return filas(n,cols,(436-(cols*1.58-.23)*s)/2,(192-(f*1.58-.58)*s)/2,s,1.58);
  }
  // Las bandejas separan las partes sin cambiar el valor ni el color de los cubitos.
  function grupos(values,labels=[],focus=[]){
    const count=values.length, gap=7, width=(434-(count-1)*gap)/count;
    const cols=width>=126?Math.min(3,Math.max(...values)):2;
    const rows=Math.ceil(Math.max(...values)/cols);
    const scale=Math.min(23,(width-14)/(cols*1.55),116/(rows*1.55));
    return values.map((n,i)=>{
      const x=3+i*(width+gap),cx=x+width/2;
      const area=`<rect x="${x}" y="14" width="${width}" height="133" rx="15" fill="${focus.includes(i)?'#caeadd':'#fffdf5'}" stroke="${focus.includes(i)?'#288564':'#dad5b9'}" stroke-width="2"/>`;
      return area+filas(n,cols,cx-(Math.min(n,cols)*1.55-.2)*scale/2,85-(Math.ceil(n/cols)*1.55-.55)*scale/2,scale,1.55)+etiqueta(cx,172,labels[i]||String(i+1));
    }).join('');
  }
  function figuras(a,b,c,d){
    return [[a,b],[c,d]].map(([w,h],i)=>{
      const s=Math.min(24,180/w,115/h),cx=110+220*i;
      return filas(w*h,w,cx-(w+.35)*s/2,85-h*s/2,s,1)+etiqueta(cx,170,w+' × '+h);
    }).join('');
  }
  const base=(n,prompt)=>[cantidad(n),prompt||'Representa '+n+' con las piezas de tu caja.'];
  const unidades=(n,prompt)=>[sueltas(n),prompt];
  function vistas(id,k){
    if(id==='caramelos'){
      const n=k===2?12:24;
      return [base(n,n===24?'Forma 24 con 2 barras y 4 cubitos.':'Forma 12 con 1 barra y 2 cubitos.'),
        unidades(n,'Cambia cada barra por 10 cubitos. El total sigue siendo '+n+'.'),
        [grupos(Array(4).fill(n/4),['Noelia','Para mí','Para mí','Para mí'],[0]),'Haz cuatro grupos iguales y aparta uno para Noelia.']];
    }
    if(id==='galletas'){
      const count=k===2?3:4;
      return [base(14,'Cada unidad representa una galleta. Forma 14.'),
        unidades(14,'Cambia la barra por 10 cubitos y añade los 4 sueltos.'),
        [grupos([...Array(count).fill(12/count),2],[...Array.from({length:count},(_,i)=>'Amigo '+(i+1)),'Sobran'],[count]),k===1?'¿Qué falta para completar otra ronda?':'Da un cubito a cada amigo en cada ronda. Los que sobran van aparte.']];
    }
    if(id==='cromos'){
      const n=k===2?30:20;
      return [base(n,'Cada barra representa diez cromos. Forma '+n+'.'),
        unidades(n,'Cambia las barras por cubitos y prepara cinco grupos.'),
        [grupos(Array(5).fill(n/5),['Animal','Animal','Deporte','Deporte','Deporte'],[0,1]),'Aparta dos de los cinco grupos para los animales.']];
    }
    if(id==='tren')return k===2?[base(20,'Empieza con dos barras. Cada unidad es un pasajero.'),base(12,'Cambia una barra por 10 cubitos y retira 8. ¿Cuántos faltan para llegar a 18?'),base(18,'Añade 6 cubitos hasta recuperar los 18 pasajeros.')]:
      [base(18,'Cada unidad representa a una persona. Forma 18.'),base(13,'Retira 5 de los 8 cubitos sueltos.'),base(20,'Añade 7 cubitos y cambia los 10 sueltos por una barra.')];
    if(id==='huertos')return k===2?
      [unidades(12,'Usa un cubito por baldosa. Construye un rectángulo de 3 × 4.'),[figuras(3,4,2,6),'Recorre los dos bordes con el dedo. Cada figura tiene 12 cubitos.']]:
      [[figuras(6,4,4,6),'Cada cubito ocupa 1 m². Gira el rectángulo. ¿Qué cambia?'],[figuras(6,4,7,3),'Cuenta los lados del borde y después los cubitos de cada huerto.']];
    if(id==='precios')return k===2?[base(80,'Cada barra representa 10 litros.'),base(40,'Aparta la mitad de las barras. ¿Qué tienes que añadir para volver a 80?')]:
      k===1?[base(120,'Parte del precio de septiembre. Cada barra vale 10 €.'),base(100,'Quita dos barras. ¿Qué fracción del precio de septiembre has quitado?')]:
      [base(100,'La placa representa 100 €. Cada casilla vale 1 €.'),base(120,'Añade 2 barras. Ahora calcula el 20 % sobre todo lo que ves.'),base(96,'Retira 24 unidades. Cambia la placa por barras para poder restar.')];
    if(id==='ruta')return k===2?
      [base(6,'En media hora a 12 km/h recorre 6 km. Cada cubito vale 1 km.'),base(18,'Añade los 12 km de la segunda media hora. ¿Cuánto recorrió en una hora?')]:
      [base(12,'Forma los 12 km de ida con una barra y dos cubitos.'),[grupos([6,6,6,6],['Ida','Ida','Vuelta','Vuelta'],[0,1]),'En la ida avanza un grupo cada media hora. En la vuelta avanza dos.']];
    if(id==='dados')return k===2?
      [[grupos([1,1,1,1],['Cara · cara','Cara · cruz','Cruz · cara','Cruz · cruz']),'Usa un cubito para cada resultado posible.'],[grupos([1,1,1,1],['Cara · cara','Cara · cruz','Cruz · cara','Cruz · cruz'],[1,2]),'Separa los casos con una cara y una cruz.']]:
      k===1?[[grupos([2,5],['Dado verde','Dado azul'],[0]),'Pon una fila de cubitos por dado.'],[grupos([5,2],['Dado verde','Dado azul'],[0]),'Intercambia las cantidades sin cambiar los nombres de los dados.']]:
      [[grupos([1,6],['Dado verde','Dado azul'],[0]),'Mueve un cubito de derecha a izquierda. ¿Cuántas formas hay de sumar 7 con dos dados?'],[grupos([6,1],['Dado verde','Dado azul'],[0]),'Para cuando los dados marquen 6 y 1. ¿Podrías hacer lo mismo con dos seises?']];
    if(id==='cajas'){
      const labels=['Manzanas','Peras','Mezcla'];
      if(k===2)return [[grupos([1,1,1],labels),'Cada cubito es un contenido posible para la caja «Mezcla».'],[grupos([0,1,1],labels,[1,2]),'Sale una pera. Si la etiqueta puede ser cierta, ¿qué posibilidades quedan?']];
      return [[grupos([1,1,1],labels),'Pon un cubito por cada posible contenido de la caja «Mezcla».'],[grupos([1,1,0],labels,[0,1]),'La etiqueta es falsa. Descarta la mezcla.'],...(k===1?[[grupos([0,1,0],labels,[1]),'Sale una pera. Ya puedes descartar que esta caja sea de manzanas.']]:[])];
    }
    return [];
  }
  function mini(i){
    const scale=[26,8,4,3][i],width=[1.35,10.35,10.35,13.5][i],h=[1,1,10,10][i];
    return svg(96,58,ficha(i,(96-width*scale)/2,29-(h-(i===3?3:.3))*scale/2,scale));
  }
  return {vistas,mini,imagen:contenido=>svg(440,186,contenido)};
})();

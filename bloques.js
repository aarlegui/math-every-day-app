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
        [grupos(Array(4).fill(n/4),['Noelia','Para mí','Para mí','Para mí'],[1,2,3]),'Haz cuatro grupos iguales y aparta uno para Noelia.']];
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
        [grupos(Array(5).fill(n/5),['Animal','Animal','Deporte','Deporte','Deporte'],k===2?[2,3,4]:[0,1]),k===2?'Cuenta los tres grupos de deportes.':'Aparta dos de los cinco grupos para los animales.']];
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
  // Cada gráfico conserva las cantidades del problema. La pista deja el último paso abierto.
  function explicar(id,k,ok){
    const ink='#193d38',green='#11664e',rust='#a94320',blue='#2254a1';
    const mint='#def4e8',peach='#ffeadb',sky='#e4efff',sand='#f6f3e9';
    const box=(x,y,w,h,fill,r=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
    const label=(x,y,t,size=17,color=ink)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="700">'+t+'</text>';
    const line=(d,color=ink,width=2.5)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
    const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
    const group=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>';
    const panel=(h,body,alt,answer,hint)=>({svg:svg(360,h,body),alt,resultado:ok?answer:hint});
    if(id==='caramelos'||id==='cromos'){
      const candy=id==='caramelos',n=candy?4:5,per=candy?(k?3:6):(k?6:4);
      const split=candy?1:2, w=340/n,cut=10+w*split;
      const left=candy?'Noelia':'Animales',right=candy?'Para mí':'Deportes';
      const focusLeft=!candy&&!k;
      const part=(x,width,title,focus)=>{
        const c=focus?green:rust;
        return label(x+width/2,26,title,17,c)+group(x+6,40,line('M0 6V0h'+(width-12)+'v6',c));
      };
      const head=part(10,w*split,left,focusLeft)+part(cut,w*(n-split),right,!focusLeft);
      const tiles=rep(n,i=>{
        const focus=(i<split)===focusLeft;
        const cols=candy?3:2, s=candy?14:13;
        return group(10+i*w,51,box(3,0,w-6,108,focus?mint:peach)+
          filas(per,cols,(w-(cols*1.57-.22)*s)/2,41-(Math.ceil(per/cols)*1.57-.87)*s/2,s)+
          label(w/2,99,per,21,focus?green:rust));
      });
      const count=focusLeft?split:n-split;
      return panel(170,head+tiles,n+' grupos de '+per+'. '+(candy?'Uno para Noelia y tres para mí.':'Dos de animales y tres de deportes.'),
        Array(count).fill(per).join(' + ')+' = '+count*per+(candy?' caramelos':' cromos'),
        'Suma los grupos de «'+(focusLeft?left:right)+'»');
    }
    if(id==='galletas'){
      const cookie=(x,y)=>dot(x,y,13,'#b76c28')+dot(x,y-1,12,'#f6bd60')+dot(x-5,y-4,2.5,'#824329')+dot(x+5,y-3,2,'#824329')+dot(x,y+5,2.5,'#824329');
      const friends=rep(4,i=>group(12+i*85,8,box(0,0,80,108,mint)+label(40,23,'Amigo '+(i+1),15)+
        rep(3,j=>cookie(23+j%2*34,j<2?48:84))+
        (k?(i<2?cookie(57,84):'<circle cx="57" cy="84" r="13" stroke="#b64d1d" stroke-width="2" stroke-dasharray="4 3" fill="white"/>'+label(57,90,'?',17,rust)):'')));
      const rest=box(12,125,335,45,peach)+(k?label(180,154,'Una ronda completa necesita 4',17,rust):
        cookie(86,148)+cookie(120,148)+label(222,154,'Sin repartir',18,rust));
      return panel(181,friends+rest,k?'Dos amigos tienen cuatro galletas y los otros dos tienen tres. Cada hueco indica una galleta que falta.':'Cuatro amigos tienen tres galletas cada uno. Quedan dos sin repartir.',
        k?'16 − 14 = 2 galletas más':'4 × 3 + 2 = 14 galletas',k?'Cuenta los huecos':'¿Alcanza para otra ronda?');
    }
    if(id==='tren'){
      const a=k?20:18,b=k?12:13,c=k?18:20;
      const cars=[a,b,c].map((num,i)=>group(7+i*128,0,
        label(45,26,['Inicio','Después','Final'][i],16)+box(0,42,90,74,[sky,peach,mint][i],14)+
        box(8,51,74,54,'white')+label(45,89,!ok&&i===2&&!k?'?':num,31,[blue,rust,green][i])+
        dot(20,119,8,ink)+dot(70,119,8,ink))).join('');
      const arrows=group(100,78,line('M0 0h29m-7 -7l7 7 -7 7',rust,3))+group(228,78,line('M0 0h29m-7 -7l7 7 -7 7',green,3));
      return panel(182,cars+arrows+line('M9 131H351')+label(109,161,'−'+(a-b)+' bajan',18,rust)+label(251,161,'+'+(k&&!ok?'?':c-b)+' suben',18,green),
        a+' pasajeros al empezar. Quedan '+b+' tras la bajada. '+(k?'La meta es llegar a 18.':'Suben siete.'),
        k?'18 − 12 = 6 personas':'20 − 18 = 2 personas más',k?'12 + ? = 18':'¿Suben más de los que bajan?');
    }
    if(id==='huertos'){
      const plots=(k?[[4,3],[6,2]]:[[6,4],[7,3]]).map(([w,h],i)=>{
        const x=92+i*176,y=83,s=20,c=i?blue:green;
        const grid=rep(w*h,j=>box((j%w)*s,Math.floor(j/w)*s,s-1,s-1,i?'#9bc7ff':'#88d7af',1));
        return label(x,23,w+' × '+h,19,c)+group(x-w*s/2,y-h*s/2,grid+line('M0 0h'+w*s+'v'+h*s+'H0Z',c,3))+
          label(x,151,k?'12 baldosas':'Borde de 20 m',16)+box(x-79,162,158,37,i?sky:mint)+
          label(x,187,k?(ok?2*(w+h):'?')+' unidades':(ok?w*h:'?')+' m²',18,c);
      }).join('');
      return panel(209,plots,k?'Mosaicos de cuatro por tres y seis por dos. Cuenta los lados exteriores de las baldosas.':'Huertos de seis por cuatro y siete por tres metros. Cada cuadrado ocupa un metro cuadrado.',
        k?'Misma área, distinto perímetro':'Misma valla, distinta superficie',k?'Recorre cada borde con el dedo':'Cuenta las casillas de dentro');
    }
    if(id==='precios'){
      if(k){
        const strip=rep(6,i=>group(12+i*56,52,box(0,0,54,58,i===5?peach:mint,7)+label(27,36,'20 €',17,i===5?rust:green)));
        return panel(174,label(180,29,'120 € en 6 partes iguales',19)+strip+line('M16 120v7h270v-7',green)+
          label(151,155,'Quedan 100 €',18,green)+line('M298 58l43 46',rust,3)+label(320,151,'−20 €',16,rust),
          'Seis grupos de veinte euros. Al quitar el último quedan cinco grupos.',
          '1 de 6 partes = 1/6 del precio','¿Qué parte del total quitas?');
      }
      const bars=[100,120,96].map((n,i)=>group(14,10+i*65,
        label(52,17,['Inicio','Sube 20 %','Baja 20 %'][i],16)+box(0,26,240,22,sand,4)+box(0,26,n*2,22,'#66b69c',4)+
        (i?box(i===1?200:192,26,i===1?40:48,22,i===1?'#286ac2':'#e98555',3)+label(219,17,i===1?'+20 €':'−24 €',16,i===1?blue:rust):'')+
        rep(4,j=>line('M'+((j+1)*(i===2?48:40))+' 26v22','white',2))+
        label(290,44,i===2&&!ok?'? €':n+' €',21))).join('');
      return panel(204,bars,'Sobre cien euros se añaden veinte. Se descuentan veinticuatro de los ciento veinte euros.',
        '100 € + 20 € − 24 € = 96 €','¿Qué es mayor, la subida o la rebaja?');
    }
    if(id==='dados'){
      const die=(n,c)=>box(0,0,38,38,c,7)+rep(n,i=>{
        const pos=['','4','08','048','0268','02468','023568'][n][i];
        return dot(9+pos%3*10,9+Math.floor(pos/3)*10,3.5,'white');
      });
      const pair=(a,b)=>die(a,green)+group(43,0,die(b,blue));
      if(k){
        const photos=[2,5].map((n,i)=>group(11+i*176,10,box(0,0,162,143,sand)+
          label(81,25,'Foto '+(i+1),17)+'<g transform="translate(22 38) scale(1.45)">'+pair(n,7-n)+'</g>'+
          label(81,126,n+' + '+(7-n)+' = 7',20))).join('');
        return panel(164,photos,'Primero el verde marca dos y el azul cinco. Después el verde marca cinco y el azul dos.',
          'Dos resultados, la misma suma','Fíjate solo en el dado verde');
      }
      return panel(203,box(7,8,221,187,mint)+box(235,8,118,187,sky)+label(117,34,'Suman 7',19,green)+label(294,34,'Suman 12',19,blue)+
        rep(6,i=>group(24+i%2*105,48+Math.floor(i/2)*49,pair(i+1,6-i)))+group(254,97,pair(6,6)),
        'El verde toma cada valor de uno a seis y el azul lo completa hasta siete. Para doce solo valen dos seises.',
        '6 formas de sumar 7 y 1 de sumar 12','Cuenta las parejas de cada lado');
    }
    if(id==='ruta'){
      const slices=rep(3,i=>group(10+i*114,50,box(0,0,111,78,i===2?sky:mint)+label(55,26,'30 min',17)+
        label(55,57,(i===2?12:6)+' km',23,i===2?blue:green)));
      return panel(188,label(122,25,'Ida · 12 km/h',17,green)+label(293,25,'24 km/h',17,blue)+
        line('M14 43v-7h216v7',green)+line('M241 43v-7h106v7',blue)+slices+
        label(121,159,'60 min de ida',18,green)+label(294,155,'30 min',17,blue)+label(294,175,'de vuelta',16,blue),
        'Dos medias horas de ida recorriendo seis kilómetros cada media hora y una de vuelta recorriendo doce.',
        k?'24 km ÷ 1,5 h = 16 km/h':'La ida dura el doble que la vuelta',k?'Suma los kilómetros y los minutos':'¿Qué velocidad dura más tiempo?');
    }
    if(id==='cajas'){
      const fruit=apple=>line('M0 0q0 -8 4 -12','#815021',3)+
        (apple?dot(-5,6,12,'#e35344')+dot(5,6,12,'#e35344'):dot(0,0,9,'#97ba32')+dot(0,10,13,'#97ba32'))+
        '<ellipse transform="rotate(28 -4 -10)" cx="-4" cy="-10" rx="7" ry="3.6" fill="#307845"/>';
      const crates=rep(3,i=>{
        const type=k?[1,0,2][i]:i,hidden=k&&!ok&&i===2;
        return group(7+i*116,45,box(0,0,114,83,(!k&&i===2)?peach:sand)+
          label(57,23,k?['Mezcla','Peras','Manzanas'][i]:['Manzanas','Peras','Mezcla'][i],16)+
          (hidden?label(57,68,'?',30):group(35,51,fruit(type!==1))+group(79,51,fruit(type===0)))+
          (!k&&i===2?line('M17 36L96 76M17 76L96 36',rust,4):'')+
          label(57,110,k?(hidden?'¿?':['Peras','Manzanas','Mezcla'][i]):(i===2?'Imposible':'Posible'),16,(!k&&i===2)?rust:green));
      });
      return panel(171,label(180,27,k?'Etiqueta falsa → contenido real':'¿Qué puede haber en «Mezcla»?',18)+crates,
        k?'De la caja con etiqueta Mezcla sale una pera. La de Peras no puede contener peras solas.':'La etiqueta Mezcla es falsa. Solo son posibles dos contenidos, todo manzanas o todo peras.',
        k?'«Manzanas» contiene ambas frutas':'Una fruta basta para saberlo',k?'¿Qué contenido queda libre?':'¿En qué caja descartas la mezcla?');
    }
  }

  return {vistas,mini,explicar,imagen:contenido=>svg(440,186,contenido)};
})();

'use strict';
const $=id=>document.getElementById(id);
const set=(id,value)=>{$(id).textContent=String(value??'Información no disponible');};
const dateLabel=value=>{if(!value)return 'No disponible';const d=new Date(`${String(value).slice(0,10)}T12:00:00`);return Number.isNaN(d.getTime())?String(value):new Intl.DateTimeFormat('es-CR',{dateStyle:'long'}).format(d);};
const available=r=>r.estado_datos==='disponible';
let records=[];
function showPage(){const requested=location.hash.slice(1)||'inicio';const page=requested==='obra'?'inicio':requested;const valid=['inicio','actividad','seguridad','galeria','chatbot','transparencia'].includes(page)?page:'inicio';document.querySelectorAll('[data-view]').forEach(el=>el.hidden=el.dataset.view!==valid);document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===valid)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});window.scrollTo(0,0);document.dispatchEvent(new CustomEvent('diaraVistaActiva',{detail:valid}));}
// Resumen ciudadano: clasificaciones diarias del JSON, no avance contractual.
function actualizarResumen(obra) {
    const dias = [...new Map(records.filter(r => r.fecha).map(r => [r.fecha, r])).values()];
    const contar = estado => dias.filter(r => r.estado_dia === estado).length;
    const actividad = contar('con_actividad');
    const bajaCalidad = contar('con_actividad_baja_calidad');
    const sinActividadVisible = contar('sin_actividad_visible');
    const noSePuedeSaber = contar('no_se_puede_saber');
    const sinFotos = contar('sin_datos');
    const utiles = actividad + bajaCalidad + sinActividadVisible;
    const faltantes = noSePuedeSaber + sinFotos;
    const sinClasificar = dias.length - utiles - faltantes;
    const numero = n => new Intl.NumberFormat('es-CR').format(n);

    set('estado-actividad', dias.length > sinClasificar ? numero(actividad + bajaCalidad) : 'No disponible');
    set('actividad-contexto', `${numero(actividad)} con actividad y ${numero(bajaCalidad)} con fotos de baja calidad.`);
    set('avance-contractual', obra.avance_contractual ?? 'No disponible');
    set('total-registros', dias.length > sinClasificar ? numero(utiles) : 'No disponible');
    set('registros-contexto', `${numero(utiles)} de ${numero(dias.length)} días listados; incluye ${numero(sinActividadVisible)} sin actividad visible.`);
    set('dias-sin-datos', dias.length > sinClasificar ? numero(faltantes) : 'No disponible');
    set('faltantes-contexto', `${numero(noSePuedeSaber)} sin conclusión y ${numero(sinFotos)} sin fotos. No implica inactividad.${sinClasificar ? ` ${numero(sinClasificar)} sin clasificación.` : ''}`);
}

function showDay(index) {
    const r = records[index];
    if (!r) return;
    $('fecha-selector').value = String(index);
    selectedIndex = index;
    const parts = String(r.fecha).split('-').map(Number);
    if (parts.length === 3 && parts.every(Number.isFinite)) {
        month = new Date(parts[0], parts[1] - 1, 1, 12);
    }
    renderCalendar();
    const target = $('day-detail');
    target.replaceChildren();
    const add = (tag, value) => {
        const element = document.createElement(tag);
        element.textContent = value;
        target.append(element);
        return element;
    };
    const estados = {
        con_actividad: 'Con actividad',
        con_actividad_baja_calidad: 'Con actividad (fotos de baja calidad)',
        sin_actividad_visible: 'Sin actividad visible',
        no_se_puede_saber: 'No se puede saber',
        sin_datos: 'Sin datos (sin fotos)'
    };
    add('h3', dateLabel(r.fecha));
    const estado = add('p', 'Estado del día: ' + (estados[r.estado_dia] ?? 'Sin clasificación disponible'));
    estado.style.fontWeight = '700';
    add('p', r.resumen_dia || 'No hay un resumen diario disponible.');
    const grid = document.createElement('div');
    grid.className = 'day-values';
    const valores = [
        ['Fotos capturadas', r.n_fotos],
        ['Fotos aptas para análisis', r.n_fotos_usables]
    ];
    if (['con_actividad', 'con_actividad_baja_calidad', 'sin_actividad_visible'].includes(r.estado_dia)) {
        valores.push(['Personas detectadas (valor informado)', r.personas_detectadas]);
        valores.push(['Maquinaria detectada (valor informado)', r.maquinaria_detectada]);
    }
    for (const [label, value] of valores) {
        const box = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = value ?? 'No disponible';
        box.append(label, strong);
        grid.append(box);
    }
    target.append(grid);
    if (r.estado_dia === 'no_se_puede_saber') {
        add('p', 'La calidad de la evidencia no permite concluir si hubo trabajo. Por eso no se presentan conteos de actividad.');
    } else if (r.estado_dia === 'sin_datos') {
        add('p', 'La falta de fotografías no demuestra que la obra estuvo detenida.');
    } else if (r.estado_dia === 'con_actividad_baja_calidad') {
        add('p', 'Se observaron señales de actividad, pero la baja calidad de las imágenes limita su interpretación.');
    } else if (r.estado_dia === 'sin_actividad_visible') {
        add('p', 'No se identificó actividad laboral visible según la clasificación diaria. Puede haber detecciones aisladas; esto no demuestra una paralización.');
    }
    if (r.fuente_personas && ['con_actividad', 'con_actividad_baja_calidad', 'sin_actividad_visible'].includes(r.estado_dia)) {
        add('p', 'Fuente del conteo de personas: ' + r.fuente_personas).className = 'muted';
    }
    add('p', 'La cámara registra solo una parte de la jornada. La actividad observada no equivale al avance contractual.').className = 'muted';
    document.dispatchEvent(new CustomEvent('diaraFechaSeleccionada', { detail: r }));
}
function mostrarInformacionObra(datos){const obra=datos.obra??{};records=[...(datos.registros??[])].sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));set('nombre-obra',obra.nombre);set('ubicacion-obra',obra.ubicacion);set('ultima-actualizacion',`Último registro informado: ${dateLabel(obra.ultima_actualizacion)}`);set('aviso-datos',/simulad/i.test(datos.tipo_datos??'')?'Modo demostración · Los datos son simulados, no mediciones reales.':(/^REALES\b/i.test(datos.tipo_datos??'')?'Fuente: c\u00e1mara dIAra (CGR). Datos procesados por el Grupo 3 de LEAD University.':(datos.tipo_datos??'Fuente de datos no identificada')));set('fuente-datos',datos.tipo_datos??'Fuente no identificada');actualizarResumen(obra);const info=$('info-obra');info.replaceChildren();for(const [label,value] of [['Nombre',obra.nombre],['Ubicación',obra.ubicacion],['Institución responsable',obra.institucion_responsable],['Avance contractual',obra.avance_contractual],['Fuente',datos.tipo_datos]]){const p=document.createElement('p');const b=document.createElement('strong');b.textContent=label+': ';p.append(b,String(value??'Información no disponible'));info.append(p);}const select=$('fecha-selector'),timeline=$('mini-timeline');select.replaceChildren();timeline.replaceChildren();records.forEach((r,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=dateLabel(r.fecha);select.append(option);});select.disabled=!records.length;if(records.length)showDay(records.length-1);else {set('day-detail','No hay registros disponibles.');renderCalendar();}}
async function cargarDatos(){try{const response=await fetch('../data/datos_limoncito.json',{cache:'no-cache'});if(!response.ok)throw new Error(`HTTP ${response.status}`);const datos=await response.json();window.datosDiara=datos;mostrarInformacionObra(datos);document.dispatchEvent(new CustomEvent('datosDiaraListos',{detail:datos}));}catch(error){console.error(error);set('aviso-datos','No fue posible cargar los datos. Verifique el servidor y el archivo JSON.');set('day-detail','Información no disponible.');$('fecha-selector').disabled=true;renderCalendar();const retry=document.createElement('button');retry.className='quiet';retry.textContent='Volver a intentar';retry.onclick=cargarDatos;$('aviso-datos').append(' ',retry);}}
function init(){showPage();window.addEventListener('hashchange',showPage);$('fecha-selector').addEventListener('change',e=>showDay(Number(e.target.value)));initExtras();cargarDatos();}document.addEventListener('DOMContentLoaded',init);

let month=new Date(),selectedIndex=-1;
function renderCalendar(){
 const grid=$('mini-timeline');grid.replaceChildren();const y=month.getFullYear(),m=month.getMonth();
 set('calendar-month',new Intl.DateTimeFormat('es-CR',{month:'long',year:'numeric'}).format(month));
 const offset=(new Date(y,m,1).getDay()+6)%7;
 for(let i=0;i<offset;i++)grid.append(document.createElement('span'));
 const n=new Date(y,m+1,0).getDate();
 for(let d=1;d<=n;d++){
  const key=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const idx=records.findIndex(r=>r.fecha===key);const r=records[idx];
  const b=document.createElement('button');b.type='button';b.textContent=d;
  const mark=document.createElement('span');mark.textContent=r?(available(r)?'●':'◇'):'–';b.append(mark);
  b.className=r?(available(r)?'has-data':'missing'):'unlisted';
  b.setAttribute('aria-label',dateLabel(key)+': '+(r?(available(r)?'Con datos':'Sin datos informados'):'Fecha sin registro listado'));
  b.setAttribute('aria-pressed',String(idx>=0&&idx===selectedIndex));
  b.onclick=()=>{if(idx>=0){showDay(idx);}else{selectedIndex=-1;$('fecha-selector').selectedIndex=-1;renderCalendar();set('day-detail',dateLabel(key)+' · No hay un registro listado para esta fecha. No permite determinar la actividad.');}};
  grid.append(b);
 }
}
function initExtras(){
 const panel=$('access-panel'),toggle=$('access-toggle');
 function close(){panel.hidden=true;toggle.setAttribute('aria-expanded','false');}
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();toggle.focus();}});
 document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))close();});
 function pref(id,cls,value){document.body.classList.toggle(cls,value);$(id).setAttribute('aria-pressed',String(value));try{localStorage.setItem('diara-'+id,String(value));}catch{}}
 for(const [id,cls] of [['text-size','large-text'],['contrast','high-contrast']]){let val=false;try{val=localStorage.getItem('diara-'+id)==='true';}catch{}pref(id,cls,val);$(id).onclick=()=>pref(id,cls,!document.body.classList.contains(cls));}
 $('reset-access').onclick=()=>{pref('text-size','large-text',false);pref('contrast','high-contrast',false);};
 for(const [id,delta] of [['prev-month',-1],['next-month',1]])$(id).onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+delta,1,12);renderCalendar();};
 $('share').onclick=async()=>{const url=new URL(location.href);url.hash='inicio';try{if(navigator.share){await navigator.share({title:'dIAra | La obra, día a día',url:url.href});}else if(navigator.clipboard){await navigator.clipboard.writeText(url.href);set('share-status','Enlace copiado');}else{set('share-status',url.href);}}catch(e){if(e.name!=='AbortError')set('share-status','No se pudo compartir. Copie el enlace de la barra del navegador.');}};
}

/* V4: la portada muestra la foto real más reciente de la cámara (si no carga, queda la ilustración). */
document.addEventListener('datosDiaraListos',e=>{
  const registros=[...((e.detail||{}).registros||[])].filter(r=>Array.isArray(r.fotografias)&&r.fotografias.some(f=>f.usable));
  const r=registros.sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha))).pop();
  if(!r)return;
  const minutos=h=>{const [hh,mm]=String(h||'0:0').split(':').map(Number);return hh*60+(mm||0);};
  const foto=r.fotografias.filter(f=>f.usable&&/^https:\/\//.test(f.url||'')).sort((a,b)=>Math.abs(minutos(a.hora)-720)-Math.abs(minutos(b.hora)-720))[0];
  if(!foto)return;
  const fig=$('hero-foto'),img=$('hero-foto-img'),arte=document.querySelector('.hero-art');
  if(!fig||!img)return;
  const hora=String(foto.hora||'').slice(0,5);
  img.onload=()=>{fig.hidden=false;arte.querySelectorAll(':scope>svg,:scope>span').forEach(el=>el.setAttribute('hidden',''));arte.removeAttribute('role');arte.removeAttribute('aria-label');};
  img.onerror=()=>{fig.hidden=true;};
  img.alt=`Foto de la cámara de la obra del ${dateLabel(r.fecha)} a las ${hora}`;
  if(foto.invertida)img.classList.add('invertida');
  $('hero-foto-texto').textContent=`Foto más reciente de la cámara · ${dateLabel(r.fecha)}, ${hora} · Fuente: dIAra (CGR)`;
  img.src=foto.url;
});

/* Accesos rápidos de Actividad: botones (no enlaces #) para no cambiar de página en el enrutador por hash. */
document.addEventListener('click',e=>{const b=e.target.closest('.saltos [data-ir]');if(!b)return;
  const destino=b.dataset.ir==='hitos'?document.querySelector('.dv-linea-hitos'):document.getElementById(b.dataset.ir);
  if(!destino)return;destino.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  const foco=destino.querySelector('h2,h3');if(foco){foco.setAttribute('tabindex','-1');foco.focus({preventScroll:true});}});

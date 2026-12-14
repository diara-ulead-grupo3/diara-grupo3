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
    set('registros-contexto', `${numero(utiles)} de ${numero(dias.length)} días permiten identificar si hubo actividad, aunque algunas fotos tienen limitaciones. Incluye ${numero(sinActividadVisible)} sin trabajo visible.`);
    set('dias-sin-datos', dias.length > sinClasificar ? numero(faltantes) : 'No disponible');
    set('faltantes-contexto', `${numero(noSePuedeSaber)} sin conclusión y ${numero(sinFotos)} sin fotos. No implica inactividad.${sinClasificar ? ` ${numero(sinClasificar)} sin clasificación.` : ''}`);
}


function estadoFotos(registro) {
    if (!registro) return 'sin-registro';

    if (registro.n_fotos !== null &&
        registro.n_fotos !== undefined &&
        Number.isFinite(Number(registro.n_fotos))) {
        return Number(registro.n_fotos) > 0
            ? 'con-fotos' : 'sin-fotos';
    }

    if (Array.isArray(registro.fotografias) &&
        registro.fotografias.length > 0) {
        return 'con-fotos';
    }

    return 'desconocida';
}

const etiquetasFotos = {
    'con-fotos': 'Con fotograf\u00edas',
    'sin-fotos': 'Sin fotograf\u00edas',
    'desconocida': 'Disponibilidad desconocida',
    'sin-registro': 'Sin registro listado'
};

let origenDetalle = null;

function abrirDetalleDia(fecha, desdeSelector = false) {
    const dialogo = $('detalle-dialogo');

    if ($('inicio').hidden || dialogo.open) return;

    origenDetalle = desdeSelector
        ? $('fecha-selector')
        : [...$('mini-timeline').querySelectorAll('button')]
            .find(b => b.dataset.fecha === fecha);

    dialogo.showModal();
    $('detalle-cerrar').focus();
}

document.addEventListener('DOMContentLoaded', () => {
    const dialogo = $('detalle-dialogo');

    $('detalle-cerrar').onclick = () => dialogo.close();

    dialogo.addEventListener('close', () => {
        if (origenDetalle?.isConnected && !$('inicio').hidden) {
            origenDetalle.focus({ preventScroll: true });
        }
        origenDetalle = null;
    });
});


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

    function agregar(destino, tag, texto, clase) {
        const elemento = document.createElement(tag);
        elemento.textContent = texto;
        if (clase) elemento.className = clase;
        destino.append(elemento);
        return elemento;
    }

    const estados = {
        con_actividad: [
            'Se observ\u00f3 actividad',
            'Las im\u00e1genes muestran se\u00f1ales de trabajo en la obra.'
        ],
        con_actividad_baja_calidad: [
            'Se observ\u00f3 actividad con limitaciones',
            'Hay se\u00f1ales de trabajo, pero algunas fotograf\u00edas son de baja calidad.'
        ],
        sin_actividad_visible: [
            'No se observ\u00f3 trabajo en las im\u00e1genes',
            'Esto no significa que la obra estuviera detenida.'
        ],
        no_se_puede_saber: [
            'No hay evidencia suficiente',
            'Las im\u00e1genes no permiten determinar si hubo actividad.'
        ],
        sin_datos: [
            'No hay fotograf\u00edas',
            'No podemos determinar si hubo trabajo ese d\u00eda.'
        ]
    };

    const estado = estados[r.estado_dia] || [
        'Informaci\u00f3n insuficiente',
        'No hay una clasificaci\u00f3n disponible.'
    ];

    agregar(target, 'h3', dateLabel(r.fecha));
    agregar(target, 'strong', estado[0], 'v7-estado-dia');
    agregar(target, 'p', estado[1]);

    const disponibilidad = estadoFotos(r);

    agregar(
        target, 'p',
        etiquetasFotos[disponibilidad],
        'muted'
    );

    const grid = document.createElement('div');
    grid.className = 'day-values';

    function valor(destino, titulo, dato) {
        const caja = document.createElement('div');
        caja.append(titulo);
        agregar(caja, 'strong', String(dato ?? 'No disponible'));
        destino.append(caja);
    }

    valor(grid, 'Fotos capturadas', r.n_fotos);
    valor(grid, 'Fotos aptas para evaluar', r.n_fotos_usables);
    target.append(grid);

    if (disponibilidad === 'con-fotos') {
        const boton = agregar(
            target, 'button',
            'Ver fotograf\u00edas del d\u00eda',
            'quiet v7-ver-fotos'
        );

        boton.type = 'button';

        boton.onclick = () => {
            document.dispatchEvent(
                new CustomEvent('diaraFechaSeleccionada', {detail: r})
            );

            origenDetalle = null;
            $('detalle-dialogo').close();
            location.hash = 'galeria';
        };
    }

    const mas = document.createElement('details');
    mas.className = 'v7-mas-detalles';

    agregar(mas, 'summary', 'Ver m\u00e1s detalles');

    agregar(
        mas, 'p',
        r.resumen_dia || 'No hay un resumen adicional.'
    );

    const evaluable = [
        'con_actividad',
        'con_actividad_baja_calidad',
        'sin_actividad_visible'
    ].includes(r.estado_dia);

    if (evaluable) {
        const conteos = document.createElement('div');
        conteos.className = 'day-values';

        valor(conteos, 'Personas detectadas', r.personas_detectadas);
        valor(conteos, 'Maquinaria detectada', r.maquinaria_detectada);
        mas.append(conteos);

        if (r.fuente_personas) {
            agregar(
                mas, 'p',
                'Fuente del conteo: ' + r.fuente_personas,
                'muted'
            );
        }
    }

    target.append(mas);

    agregar(
        target, 'p',
        'La c\u00e1mara registra solo parte de la jornada. La actividad observada no equivale al avance contractual.',
        'muted'
    );

    document.dispatchEvent(
        new CustomEvent('diaraFechaSeleccionada', { detail: r })
    );
}

function mostrarInformacionObra(datos){const obra=datos.obra??{};records=[...(datos.registros??[])].sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));set('nombre-obra',obra.nombre);set('ubicacion-obra',obra.ubicacion);set('ultima-actualizacion',`Último registro informado: ${dateLabel(obra.ultima_actualizacion)}`);set('aviso-datos',/simulad/i.test(datos.tipo_datos??'')?'Modo demostración · Los datos son simulados, no mediciones reales.':(/^REALES\b/i.test(datos.tipo_datos??'')?'Fuente: c\u00e1mara dIAra (CGR). Datos procesados por el Grupo 3 de LEAD University.':(datos.tipo_datos??'Fuente de datos no identificada')));set('fuente-datos',datos.tipo_datos??'Fuente no identificada');actualizarResumen(obra);const info=$('info-obra');info.replaceChildren();for(const [label,value] of [['Nombre',obra.nombre],['Ubicación',obra.ubicacion],['Institución responsable',obra.institucion_responsable],['Avance contractual',obra.avance_contractual],['Fuente',datos.tipo_datos]]){const p=document.createElement('p');const b=document.createElement('strong');b.textContent=label+': ';p.append(b,String(value??'Información no disponible'));info.append(p);}const select=$('fecha-selector'),timeline=$('mini-timeline');select.replaceChildren();timeline.replaceChildren();records.forEach((r,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=dateLabel(r.fecha);select.append(option);});select.disabled=!records.length;if(records.length)showDay(records.length-1);else {set('day-detail','No hay registros disponibles.');renderCalendar();}}
async function cargarDatos(){try{const response=await fetch('../data/datos_limoncito.json',{cache:'no-cache'});if(!response.ok)throw new Error(`HTTP ${response.status}`);const datos=await response.json();window.datosDiara=datos;mostrarInformacionObra(datos);document.dispatchEvent(new CustomEvent('datosDiaraListos',{detail:datos}));}catch(error){console.error(error);set('aviso-datos','No fue posible cargar los datos. Verifique el servidor y el archivo JSON.');set('day-detail','Información no disponible.');$('fecha-selector').disabled=true;renderCalendar();const retry=document.createElement('button');retry.className='quiet';retry.textContent='Volver a intentar';retry.onclick=cargarDatos;$('aviso-datos').append(' ',retry);}}
function init(){showPage();window.addEventListener('hashchange',showPage);$('fecha-selector').addEventListener('change', e => {
        if (!e.target.value) return;
        const index = Number(e.target.value);
        showDay(index);
        if (e.isTrusted && records[index]) {
            abrirDetalleDia(records[index].fecha, true);
        }
    });initExtras();cargarDatos();}document.addEventListener('DOMContentLoaded',init);

let month=new Date(),selectedIndex=-1;

function renderCalendar() {
    const grid = $('mini-timeline');
    grid.replaceChildren();

    const y = month.getFullYear();
    const m = month.getMonth();

    set('calendar-month', new Intl.DateTimeFormat('es-CR', {
        month: 'long',
        year: 'numeric'
    }).format(month));

    const offset = (new Date(y, m, 1).getDay() + 6) % 7;

    for (let i = 0; i < offset; i++) {
        grid.append(document.createElement('span'));
    }

    const n = new Date(y, m + 1, 0).getDate();

    for (let d = 1; d <= n; d++) {
        const key = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        const idx = records.findIndex(r => r.fecha === key);
        const r = records[idx];
        const estado = estadoFotos(r);

        const marcas = {
            'con-fotos': '\u25cf',
            'sin-fotos': '\u25c7',
            'desconocida': '?',
            'sin-registro': '\u2013'
        };

        const clases = {
            'con-fotos': 'has-data',
            'sin-fotos': 'missing',
            'desconocida': 'missing',
            'sin-registro': 'unlisted'
        };

        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.fecha = key;
        b.textContent = d;
        b.className = clases[estado];

        const mark = document.createElement('span');
        mark.textContent = marcas[estado];
        b.append(mark);

        b.setAttribute(
            'aria-label',
            dateLabel(key) + ': ' + etiquetasFotos[estado]
        );

        b.setAttribute(
            'aria-pressed',
            String(idx >= 0 && idx === selectedIndex)
        );

        b.onclick = () => {
            if (idx >= 0) {
                showDay(idx);
            } else {
                selectedIndex = -1;
                $('fecha-selector').selectedIndex = -1;
                renderCalendar();

                const detalle = $('day-detail');
                detalle.replaceChildren();

                const titulo = document.createElement('h3');
                titulo.textContent = dateLabel(key);

                const mensaje = document.createElement('p');
                mensaje.textContent =
                    'No hay un registro listado para esta fecha en los datos cargados. No es posible determinar si hubo actividad.';

                detalle.append(titulo, mensaje);
            }

            abrirDetalleDia(key);
        };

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
  img.referrerPolicy='no-referrer';
  img.src=foto.url;
});

/* Accesos rápidos de Actividad: botones (no enlaces #) para no cambiar de página en el enrutador por hash. */
document.addEventListener('click',e=>{const b=e.target.closest('.saltos [data-ir], .v7-ir-calendario[data-ir]');if(!b)return;
  const destino=b.dataset.ir==='hitos'?document.querySelector('.dv-linea-hitos'):document.getElementById(b.dataset.ir);
  if(!destino)return;destino.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  const foco=destino.querySelector('h2,h3');if(foco){foco.setAttribute('tabindex','-1');foco.focus({preventScroll:true});}});

/*
 * dIAra · Grupo 3 · Visualizaciones interactivas (Carmen Casco García)
 * comun.js: estado compartido, filtro de fechas, colores y utilidades para
 * actividad.js, linea-tiempo.js y seguridad.js.
 *
 * Los datos llegan por el mecanismo central de frontend/app.js
 * (evento "datosDiaraListos"). Este archivo no descarga los datos de la obra:
 * solo lee, de forma opcional, data/alertas_limoncito.json para anotar
 * los problemas de la cámara.
 */
'use strict';

(function () {
  const DIA_MS = 86400000;

  /* ---------- Estados del día (los define scripts/07_agregar.py) ---------- */
  // "grupo" separa lo que se observó de lo que no se puede saber.
  const ESTADOS = {
    con_actividad: {
      corto: 'Con actividad',
      largo: 'Con actividad observada',
      simbolo: '●',
      grupo: 'observado',
      explicacion: 'Hubo suficientes fotos útiles en la mañana y en la tarde, y en varias se ven personas trabajando.'
    },
    con_actividad_baja_calidad: {
      corto: 'Actividad, fotos de baja calidad',
      largo: 'Con actividad (fotos de baja calidad)',
      simbolo: '◐',
      grupo: 'observado',
      explicacion: 'Se ven personas, pero hubo pocas fotos útiles. La actividad es probable, pero la evidencia es limitada.'
    },
    sin_actividad_visible: {
      corto: 'Sin actividad visible',
      largo: 'Sin actividad visible en las fotos',
      simbolo: '○',
      grupo: 'observado',
      explicacion: 'Las fotos eran útiles y no se vio gente trabajando. No prueba que la obra estuviera detenida: la cámara no ve todo el terreno ni la noche.'
    },
    no_se_puede_saber: {
      corto: 'No se puede saber',
      largo: 'No se puede saber (fotos inservibles)',
      simbolo: '?',
      grupo: 'desconocido',
      explicacion: 'La cámara envió fotos, pero estaban borrosas, oscuras o sobreexpuestas. No hay forma de saber si hubo trabajo.'
    },
    sin_datos: {
      corto: 'Sin fotos',
      largo: 'Sin datos (la cámara no envió fotos)',
      simbolo: '×',
      grupo: 'desconocido',
      explicacion: 'No hay fotografías registradas para ese día. No podemos determinar si hubo trabajo.'
    }
  };
  const ORDEN_ESTADOS = Object.keys(ESTADOS);

  /* ---------- Paleta (CGR) validada para daltonismo ----------
   * Claro: índigo CGR #384A99, índigo claro #7383D9, naranja CGR #EA7305
   *   -> ΔE CVD mínimo 19,6 (todos los pares), contraste ≥ 3:1.
   * Alto contraste (oscuro): #5B8DEF, #3D56B8, #E8700A -> ΔE CVD 16,3.
   * El gris es deliberadamente neutro: significa "no hay información"
   * y siempre va con textura, símbolo y texto (nunca solo color). */
  const PALETAS = {
    claro: {
      fuerte: '#384A99',       // actividad con buena evidencia / Gemini
      suave: '#7383D9',        // actividad con evidencia limitada / modelo abierto
      alerta: '#EA7305',       // sin actividad visible
      desconocido: '#B9BFC8',  // no se puede saber (con textura)
      sinFotos: '#5F6B7A',     // sin fotos
      si: '#2F6FC9', parcial: '#EA7305', no: '#9A3412',
      texto: '#232323', textoSuave: '#364C63', rejilla: '#E6E8EC', eje: '#C9CDD3',
      fondo: '#FFFFFF', seleccion: '#232323'
    },
    oscuro: {
      fuerte: '#5B8DEF', suave: '#3D56B8', alerta: '#E8700A',
      desconocido: '#6B7280', sinFotos: '#A3AAB5',
      si: '#5B8DEF', parcial: '#E8700A', no: '#D9467A',
      texto: '#FFFFFF', textoSuave: '#E6E6E6', rejilla: '#333333', eje: '#666666',
      fondo: '#171717', seleccion: '#FFDC70'
    }
  };

  const estado = {
    datos: null,
    registros: [],
    porFecha: new Map(),
    alertas: [],
    min: null,
    max: null,
    desde: null,
    hasta: null,
    fechaSeleccionada: null
  };

  const modulos = [];
  const filtros = [];

  /* ---------- Utilidades de fecha y texto ---------- */
  const aFecha = iso => new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  const aIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const sumarDias = (iso, n) => aIso(new Date(aFecha(iso).getTime() + n * DIA_MS));
  const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / DIA_MS) + 1;

  function fmtFecha(iso, opciones) {
    if (!iso) return 'No disponible';
    return new Intl.DateTimeFormat('es-CR', opciones || { day: 'numeric', month: 'long', year: 'numeric' }).format(aFecha(iso));
  }
  const fmtCorta = iso => fmtFecha(iso, { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
  const fmtMes = iso => {
    const t = fmtFecha(iso, { month: 'long', year: 'numeric' });
    return t.charAt(0).toUpperCase() + t.slice(1);
  };
  const fmtNum = n => new Intl.NumberFormat('es-CR').format(n);
  const plural = (n, uno, varios) => `${fmtNum(n)} ${n === 1 ? uno : varios}`;

  function el(tag, attrs, ...hijos) {
    const nodo = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') nodo.className = v;
      else if (k === 'text') nodo.textContent = v;
      else if (k.startsWith('on')) nodo.addEventListener(k.slice(2), v);
      else nodo.setAttribute(k, v === true ? '' : v);
    }
    for (const h of hijos.flat(Infinity)) {
      if (h === null || h === undefined || h === false) continue;
      nodo.append(h instanceof Node ? h : document.createTextNode(String(h)));
    }
    return nodo;
  }

  /* ---------- Interpretación honesta de cada registro ---------- */
  // En los días sin información los conteos no son "cero": son desconocidos.
  function conteosConocidos(r) {
    return ESTADOS[r.estado_dia] ? ESTADOS[r.estado_dia].grupo === 'observado' : false;
  }
  // Ojo: el texto del modelo abierto también menciona "Gemini" ("cuenta menos
  // personas que Gemini"), por eso se revisa el inicio del texto.
  function esGemini(r) {
    return /^\s*gemini/i.test(r.fuente_personas || '');
  }
  function fuenteCorta(r) {
    const f = r.fuente_personas || '';
    if (/YOLO|modelo abierto/i.test(f)) return 'Modelo abierto YOLO11s';
    if (esGemini(r) && /CGR/i.test(f)) return 'Gemini (análisis de la CGR)';
    if (esGemini(r)) return 'Gemini (análisis del Grupo 3)';
    return 'Sin fuente';
  }

  function registrosEnRango() {
    return estado.registros.filter(r => r.fecha >= estado.desde && r.fecha <= estado.hasta);
  }

  function resumenRango(regs) {
    const c = Object.fromEntries(ORDEN_ESTADOS.map(k => [k, 0]));
    regs.forEach(r => { if (c[r.estado_dia] !== undefined) c[r.estado_dia] += 1; });
    return {
      total: regs.length,
      conteo: c,
      observados: c.con_actividad + c.con_actividad_baja_calidad + c.sin_actividad_visible,
      conActividad: c.con_actividad + c.con_actividad_baja_calidad,
      desconocidos: c.no_se_puede_saber + c.sin_datos
    };
  }

  // Unifica nombres escritos de distintas formas por la IA ("Andamio", "Andamios metalicos"...).
  function normalizarMaquina(nombre) {
    const t = String(nombre).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const reglas = [
      [/andamio/, 'Andamios'], [/retro|excavadora/, 'Excavadora o retro'], [/cargador frontal|minicargador/, 'Cargador'],
      [/grua torre/, 'Grúa torre'], [/grua|pluma|telescopic|telehandler|manipulador/, 'Grúa o manipulador'],
      [/mixer|mezcladora|hormigonera|betonera|concretera/, 'Mezcladora o mixer'], [/bomba de concreto/, 'Bomba de concreto'],
      [/generador/, 'Generador'], [/elevador|montacargas|plataforma|manlift/, 'Elevador o montacargas'],
      [/camion|volteo|camioneta|vehiculo/, 'Camión o vehículo'], [/estructura|torre metalica/, 'Estructura metálica'],
      [/compactador/, 'Compactador'], [/carretilla/, 'Carretilla']
    ];
    const regla = reglas.find(([re]) => re.test(t));
    return regla ? regla[1] : 'Equipo menor';
  }

  /* ---------- Tema (alto contraste / texto grande del sitio) ---------- */
  const tema = () => (document.body.classList.contains('high-contrast') ? 'oscuro' : 'claro');
  const colores = () => PALETAS[tema()];
  const textoGrande = () => document.body.classList.contains('large-text');
  const esMovil = () => window.matchMedia('(max-width: 640px)').matches;

  function baseLayout(extra) {
    const c = colores();
    const tam = textoGrande() ? 16 : 14; // nunca menos de 14 px (hallazgo de la Fase II)
    return Object.assign({
      font: { family: '"Inter Tight", system-ui, -apple-system, "Segoe UI", sans-serif', size: tam, color: c.texto },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      hoverlabel: {
        bgcolor: c.fondo, bordercolor: c.eje,
        font: { family: '"Inter Tight", system-ui, sans-serif', size: tam, color: c.texto },
        align: 'left'
      },
      showlegend: false,
      dragmode: false
    }, extra || {});
  }

  // Textos de Plotly en español (la barra de herramientas venía en inglés).
  const LOCALE_ES = {
    moduleType: 'locale', name: 'es-dv',
    dictionary: {
      'Download plot as a png': 'Descargar el gráfico como imagen (PNG)',
      'Download plot': 'Descargar el gráfico',
      'Produced with Plotly.js': 'Hecho con Plotly.js',
      'Double-click to zoom back out': 'Doble clic para volver al tamaño original',
      'Reset axes': 'Restablecer ejes', 'Reset view': 'Restablecer vista',
      'Toggle Spike Lines': 'Mostrar u ocultar guías', 'Autoscale': 'Escala automática',
      'Zoom': 'Acercar', 'Pan': 'Desplazar', 'Zoom in': 'Acercar', 'Zoom out': 'Alejar'
    },
    format: {
      days: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
      shortDays: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
      months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      shortMonths: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
      date: '%d/%m/%Y', decimal: ',', thousands: '.'
    }
  };
  let localeRegistrado = false;

  const CONFIG_PLOTLY = {
    locale: 'es-dv',
    responsive: true,
    displaylogo: false,
    scrollZoom: false,
    modeBarButtonsToRemove: ['zoom2d', 'pan2d', 'select2d', 'lasso2d', 'zoomIn2d', 'zoomOut2d', 'autoScale2d', 'resetScale2d', 'toggleSpikelines', 'hoverClosestCartesian', 'hoverCompareCartesian'],
    toImageButtonOptions: { format: 'png', scale: 2 }
  };

  function hayPlotly() { return typeof window.Plotly !== 'undefined'; }

  function dibujar(div, trazas, layout, alClic) {

    if (div.getBoundingClientRect().width === 0) {
      return Promise.resolve();
    }

    if (Number.isFinite(layout.height)) {
      div.style.height = layout.height + 'px';
      div.style.minHeight = layout.height + 'px';
    }

    div.style.width = '100%';
    div.style.maxWidth = '100%';
    layout.autosize = true;

    if (!hayPlotly()) {
      div.replaceChildren(el('p', { class: 'dv-aviso', text: 'No fue posible cargar la biblioteca de gráficos (Plotly.js). Los mismos datos están disponibles en la tabla de abajo.' }));
      return Promise.resolve();
    }
    if (!localeRegistrado) { try { window.Plotly.register(LOCALE_ES); } catch (e) { /* si falla, queda en inglés */ } localeRegistrado = true; }
    return window.Plotly.react(div, trazas, layout, CONFIG_PLOTLY).then(() => {
      if (alClic && !div.dataset.dvClic) {
        div.dataset.dvClic = '1';
        div.on('plotly_click', ev => { const p = ev && ev.points && ev.points[0]; if (p) alClic(p); });
      }
    });
  }

  /* ---------- Tabla accesible (alternativa a los gráficos) ---------- */
  function tablaDatos(resumen, columnas, filas, nota) {
    const tabla = el('table', { class: 'dv-tabla' },
      el('caption', { text: resumen }),
      el('thead', null, el('tr', null, columnas.map(c => el('th', { scope: 'col', text: c })))),
      el('tbody', null, filas.map(f => el('tr', null, f.map((v, i) => (i === 0 ? el('th', { scope: 'row', text: v }) : el('td', { text: v }))))))
    );
    return el('details', { class: 'dv-detalles' },
      el('summary', { text: `Ver los datos en una tabla (${plural(filas.length, 'fila', 'filas')})` }),
      el('div', { class: 'dv-tabla-scroll', tabindex: '0', role: 'region', 'aria-label': resumen }, tabla),
      nota ? el('p', { class: 'dv-nota', text: nota }) : null
    );
  }

  /* ---------- Filtro de fechas compartido ---------- */
  function presets() {
    const ultimo = estado.max;
    return [
      { id: 'todo', texto: 'Todo el periodo', desde: estado.min, hasta: ultimo },
      { id: '90', texto: 'Últimos 3 meses', desde: maxIso(estado.min, sumarDias(ultimo, -89)), hasta: ultimo },
      { id: '30', texto: 'Último mes', desde: maxIso(estado.min, sumarDias(ultimo, -29)), hasta: ultimo }
    ];
  }
  const maxIso = (a, b) => (a > b ? a : b);
  const minIso = (a, b) => (a < b ? a : b);

  function meses() {
    const lista = [];
    if (!estado.min) return lista;
    let d = aFecha(estado.min); d.setDate(1);
    const fin = aFecha(estado.max);
    while (d <= fin) {
      const inicio = aIso(d);
      const ultimoDia = aIso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
      lista.push({ valor: inicio.slice(0, 7), texto: fmtMes(inicio), desde: maxIso(inicio, estado.min), hasta: minIso(ultimoDia, estado.max) });
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12);
    }
    return lista;
  }


  function opcionesPeriodo() {
    return [
      ...presets().map(p => ({
        valor: 'p:' + p.id,
        texto: p.texto,
        desde: p.desde,
        hasta: p.hasta
      })),
      ...meses().map(m => ({
        valor: 'm:' + m.valor,
        texto: m.texto,
        desde: m.desde,
        hasta: m.hasta
      }))
    ];
  }

  function montarFiltro(contenedor, idBase) {
    const id = idBase || `dv-filtro-${filtros.length + 1}`;

    const periodo = el('select', {
      id: `${id}-periodo`,
      'aria-describedby': `${id}-ayuda`
    });

    const desde = el('input', {
      type: 'date',
      id: `${id}-desde`,
      min: estado.min,
      max: estado.max
    });

    const hasta = el('input', {
      type: 'date',
      id: `${id}-hasta`,
      min: estado.min,
      max: estado.max
    });

    const rango = el('div', {
      class: 'dv-usabilidad-rango',
      hidden: true
    },
      el('label', { class: 'dv-campo' },
        'Desde', desde),
      el('label', { class: 'dv-campo' },
        'Hasta', hasta),
      el('button', {
        type: 'button',
        class: 'quiet',
        onclick: () => {
          if (desde.value && hasta.value &&
              desde.value <= hasta.value) {
            fijarRango(desde.value, hasta.value);
          } else {
            resumen.textContent =
              'Seleccione un rango de fechas v\u00e1lido.';
          }
        }
      }, 'Aplicar fechas')
    );

    const resumen = el('p', {
      class: 'dv-filtro-resumen',
      'aria-live': 'polite'
    });

    const f = {
      periodo, desde, hasta, rango, resumen,
      personalizado: false
    };

    periodo.addEventListener('change', () => {
      if (periodo.value === 'personalizado') {
        f.personalizado = true;
        rango.hidden = false;
        return;
      }

      f.personalizado = false;
      rango.hidden = true;

      const elegido = opcionesPeriodo().find(
        p => p.valor === periodo.value
      );

      if (elegido) {
        fijarRango(elegido.desde, elegido.hasta);
        actualizarFiltros();
      }
    });

    const nodo = el('div', {
      class: 'dv-filtro dv-usabilidad-periodo',
      role: 'group',
      'aria-label': 'Periodo de consulta'
    },
      el('label', {
        class: 'dv-campo',
        for: `${id}-periodo`
      }, 'Periodo que desea consultar', periodo),
      el('p', {
        class: 'dv-nota',
        id: `${id}-ayuda`,
        text: 'Elija un periodo para actualizar los gr\u00e1ficos y el calendario. Las fechas se basan en el \u00faltimo registro disponible.'
      }),
      rango,
      resumen
    );

    contenedor.prepend(nodo);
    filtros.push(f);
    actualizarFiltros();
  }

  function actualizarFiltros() {
    if (!estado.min || !estado.max) return;

    const opciones = opcionesPeriodo();
    const r = resumenRango(registrosEnRango());

    for (const f of filtros) {
      f.periodo.replaceChildren(
        ...opciones.map(p => el('option', {
          value: p.valor,
          text: p.texto
        })),
        el('option', {
          value: 'personalizado',
          text: 'Elegir mis propias fechas'
        })
      );

      f.desde.min = estado.min;
      f.desde.max = estado.max;
      f.hasta.min = estado.min;
      f.hasta.max = estado.max;

      f.desde.value = estado.desde;
      f.hasta.value = estado.hasta;

      const actual = opciones.find(
        p => p.desde === estado.desde &&
             p.hasta === estado.hasta
      );

      f.periodo.value =
        !f.personalizado && actual
          ? actual.valor : 'personalizado';

      f.rango.hidden =
        f.periodo.value !== 'personalizado';

      f.resumen.textContent =
        `${fmtFecha(estado.desde)} al ${fmtFecha(estado.hasta)}. ` +
        `${plural(r.total, 'd\u00eda', 'd\u00edas')} registrados.`;
    }
  }

  function fijarRango(desde, hasta) {
    if (!estado.min) return;
    let a = maxIso(estado.min, minIso(desde, estado.max));
    let b = maxIso(estado.min, minIso(hasta, estado.max));
    if (a > b) [a, b] = [b, a];
    if (a === estado.desde && b === estado.hasta) return;
    estado.desde = a; estado.hasta = b;
    // Si el día elegido queda fuera del nuevo periodo, se elige el último día del periodo.
    if (!estado.fechaSeleccionada || estado.fechaSeleccionada < a || estado.fechaSeleccionada > b) estado.fechaSeleccionada = b;
    actualizarFiltros();
    notificar('filtro');
  }

  /* ---------- Selección de un día (vistas enlazadas) ---------- */
  function seleccionarDia(fecha, origen) {
    if (!estado.porFecha.has(fecha)) return;
    estado.fechaSeleccionada = fecha;
    if (fecha < estado.desde || fecha > estado.hasta) {
      // Si el día está fuera del filtro, se amplía el periodo para mostrarlo.
      fijarRango(minIso(fecha, estado.desde), maxIso(fecha, estado.hasta));
    }
    notificar('dia', origen);
  }

  // Lleva el día elegido al resto de la plataforma (detalle de Inicio y galería),
  // usando el selector existente de app.js en lugar de duplicar su lógica.
  function sincronizarPlataforma(fecha) {
    const sel = document.getElementById('fecha-selector');
    if (!sel) return false;
    const idx = (window.datosDiara && Array.isArray(window.datosDiara.registros))
      ? [...window.datosDiara.registros].sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).findIndex(r => r.fecha === fecha)
      : -1;
    if (idx < 0) return false;
    sel.value = String(idx);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  /* ---------- Registro de módulos y renderizado diferido ---------- */
  // Plotly no puede medir un contenedor oculto: cada módulo se dibuja cuando
  // su sección está visible y queda "pendiente" mientras tanto.
  function registrar(nombre, contenedorId, render) {
    modulos.push({ nombre, contenedorId, render, pendiente: true, motivo: 'datos' });
    if (estado.datos) intentar(modulos[modulos.length - 1]);
  }

  function visible(id) {
    const nodo = document.getElementById(id);
    return !!(nodo && nodo.offsetParent !== null);
  }

  function intentar(m, motivo, origen) {
    if (!estado.datos) return;
    if (!visible(m.contenedorId)) { m.pendiente = true; return; }
    const contenedor = document.getElementById(m.contenedorId);
    try {
      // Si estaba pendiente se redibuja todo; si no, solo lo que cambió.
      m.render(contenedor, { motivo: m.pendiente ? 'datos' : (motivo || 'datos'), origen });
    } catch (error) {
      console.error(`[visualizaciones] ${m.nombre}`, error);
      contenedor.append(el('p', { class: 'dv-aviso', text: 'Ocurrió un error al dibujar esta visualización. Recargue la página o consulte la tabla de datos.' }));
    }
    m.pendiente = false;
  }

  function notificar(motivo, origen) {
    modulos.forEach(m => intentar(m, motivo, origen));
  }

  /* ---------- Carga de datos ---------- */
  function recibirDatos(datos) {
    if (!datos || !Array.isArray(datos.registros)) return;
    const unicos = new Map();
    datos.registros.filter(r => r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.fecha))).forEach(r => unicos.set(r.fecha, r));
    const registros = [...unicos.values()].sort((a, b) => a.fecha.localeCompare(b.fecha)); // orden cronológico garantizado
    estado.datos = datos;
    estado.registros = registros;
    estado.porFecha = new Map(registros.map(r => [r.fecha, r]));
    estado.min = registros.length ? registros[0].fecha : null;
    estado.max = registros.length ? registros[registros.length - 1].fecha : null;
    estado.desde = estado.min; estado.hasta = estado.max;
    estado.fechaSeleccionada = estado.max;
    actualizarFiltros();
    modulos.forEach(m => { m.pendiente = true; });
    notificar('datos');
    cargarAlertas();
  }

  async function cargarAlertas() {
    try {
      const resp = await fetch('../data/alertas_limoncito.json', { cache: 'no-cache' });
      if (!resp.ok) return;
      const json = await resp.json();
      estado.alertas = (json.alertas || []).filter(a => a && a.desde && a.hasta);
      modulos.forEach(m => { m.pendiente = true; });
      notificar('alertas');
    } catch (e) { /* Las alertas son opcionales: sin ellas los gráficos funcionan igual. */ }
  }

  document.addEventListener('datosDiaraListos', ev => recibirDatos(ev.detail));
  document.addEventListener('DOMContentLoaded', () => { if (!estado.datos && window.datosDiara) recibirDatos(window.datosDiara); });
  document.addEventListener('diaraVistaActiva', () => {
    // La sección recién mostrada se dibuja; las demás quedan pendientes.
    requestAnimationFrame(() => modulos.forEach(m => { if (m.pendiente) intentar(m); }));
  });

  // Alto contraste y texto grande cambian los colores y tamaños de los gráficos.
  new MutationObserver(() => { modulos.forEach(m => { m.pendiente = true; }); notificar('tema'); })
    .observe(document.body || document.documentElement, { attributes: true, attributeFilter: ['class'] });

  let temporizador;
  window.addEventListener('resize', () => {
    clearTimeout(temporizador);
    const movil = esMovil();
    temporizador = setTimeout(() => {
      if (movil !== window.__dvMovil) { window.__dvMovil = movil; modulos.forEach(m => { m.pendiente = true; }); notificar('tamano'); }
    }, 200);
  });
  window.__dvMovil = esMovil();

  window.DiaraViz = {
    ESTADOS, ORDEN_ESTADOS, estado, DIA_MS,
    el, fmtFecha, fmtCorta, fmtMes, fmtNum, plural, aFecha, aIso, sumarDias, diasEntre,
    conteosConocidos, esGemini, fuenteCorta, normalizarMaquina, registrosEnRango, resumenRango,
    colores, tema, textoGrande, esMovil, baseLayout, dibujar, hayPlotly, tablaDatos,
    montarFiltro, fijarRango, seleccionarDia, sincronizarPlataforma, registrar
  };
})();
/*
 * dIAra · Grupo 3 · Visualización 3: panel de seguridad (casco, chaleco, arnés)
 * Responsable: Carmen Casco García (rama: visualizaciones)
 *
 * El estado de cada día viene de Gemini (CGR o Grupo 3): es el valor más frecuente
 * entre las fotos analizadas de ese día, sin contar "No determinable"
 * (ver scripts/07_agregar.py). Los días sin análisis con IA se muestran aparte,
 * para no confundir "no se analizó" con "no se pudo ver".
 */
'use strict';

(function () {
  const V = window.DiaraViz;
  if (!V) { console.error('[seguridad] Falta visualizaciones/comun.js'); return; }
  const { el } = V;
  const CONTENEDOR = 'panel-seguridad';

  const CATEGORIAS = [
    { id: 'si', valor: 'Si', texto: 'Sí lo usaban', corto: 'Sí', simbolo: '✓',
      explicacion: 'En la mayoría de las fotos analizadas donde se podía ver, las personas visibles usaban el equipo.' },
    { id: 'parcial', valor: 'Parcial', texto: 'Uso parcial', corto: 'Parcial', simbolo: '◐',
      explicacion: 'Algunas personas lo usaban y otras no, o no en todas las fotos. Es la situación más común en los datos.' },
    { id: 'no', valor: 'No', texto: 'No lo usaban', corto: 'No', simbolo: '✕',
      explicacion: 'Las personas visibles no usaban el equipo en las fotos analizadas.' },
    { id: 'nodet', valor: 'No determinable', texto: 'No determinable', corto: 'No determinable', simbolo: '?',
      explicacion: 'La IA analizó fotos de ese día, pero no pudo ver el equipo (distancia, calidad o sin personas a la vista).' },
    { id: 'sinanalisis', valor: null, texto: 'Sin análisis con IA', corto: 'Sin análisis', simbolo: '·',
      explicacion: 'Ese día no se analizaron fotos con Gemini (el modelo abierto no reconoce equipo de protección). No se sabe.' }
  ];
  const EQUIPOS = [
    { campo: 'casco', nombre: 'Casco' },
    { campo: 'chaleco', nombre: 'Chaleco reflectivo' }
  ];

  let ui = null;

  function categoria(r, campo) {
    if (!V.esGemini(r)) return 'sinanalisis';
    const v = String(r[campo] || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    if (v === 'si') return 'si';
    if (v === 'parcial') return 'parcial';
    if (v === 'no') return 'no';
    return 'nodet';
  }
  const cat = id => CATEGORIAS.find(c => c.id === id);
  const colorCat = c => ({ si: c.si, parcial: c.parcial, no: c.no, nodet: c.desconocido, sinanalisis: c.sinFotos });

  function construir(contenedor) {
    contenedor.replaceChildren();
    contenedor.classList.add('dv-modulo');
    ui = {
      titular: el('p', { class: 'dv-titular', 'aria-live': 'polite' }),
      tarjetas: el('div', { class: 'dv-tarjetas dv-tarjetas-seguridad' }),
      leyenda: el('div', { class: 'dv-leyenda' }),
      barras: el('div', { class: 'dv-grafico', role: 'img' }),
      meses: el('div', { class: 'dv-grafico', role: 'img' }),
      mesesNota: el('p', { class: 'dv-nota' }),
      tabla: el('div')
    };

    function verMas(titulo, ...contenido) {
      const detalle = el('details', {
        class: 'dv-detalles dv-usabilidad-detalle'
      },
        el('summary', { text: titulo }),
        ...contenido
      );

      detalle.addEventListener('toggle', () => {
        if (detalle.open &&
            contenedor.offsetParent !== null) {
          requestAnimationFrame(() => {
            render(contenedor, { motivo: 'filtro' });
          });
        }
      });

      return detalle;
    }

    ui.respuestaMeses = el('p', {
      class: 'dv-nota'
    });

    contenedor.append(
      el('header', { class: 'dv-encabezado' },
        el('p', { class: 'eyebrow', text: 'Visualización 3 · Panel de seguridad' }),
        el('h2', { text: '¿Se observa el uso de equipo de protección?' }),
        el('p', { class: 'dv-subtitulo', text: 'Lo que la inteligencia artificial pudo ver en las fotos sobre casco, chaleco y arnés. Es una observación, no una certificación de seguridad ni una inspección.' })
      ),
      ui.titular,
      ui.tarjetas,
      el('section', { class: 'dv-bloque' },
        el('h3', { text: '¿Cuántos días se pudo observar cada equipo?' }),
        el('p', { class: 'dv-nota', text: 'Cada barra suma todos los días del periodo. Las partes grises con textura son días en que no se sabe.' }),
        verMas('Ver gr\u00e1fico de uso de equipo',
          ui.leyenda, ui.barras)
      ),
      el('section', { class: 'dv-bloque' },
        el('h3', { text: 'Evolución mes a mes' }),
        el('p', { class: 'dv-nota', text: 'Número de días de cada mes según lo observado. Permite ver si el uso mejora o empeora y cuánta evidencia hay en cada mes.' }),
        ui.respuestaMeses,
        verMas('Ver gr\u00e1fico por mes',
          ui.meses, ui.mesesNota)
      ),
      el('details', { class: 'dv-detalles' },
        el('summary', { text: '¿Qué significa cada estado?' }),
        el('dl', { class: 'dv-definiciones' }, CATEGORIAS.map(c => [
          el('dt', null, el('span', { class: `dv-muestra dv-s-${c.id}`, 'aria-hidden': 'true' }), `${c.simbolo} ${c.texto}`),
          el('dd', { text: c.explicacion })
        ]))
      ),
      el('div', { class: 'dv-limites' },
        el('strong', { text: 'Límites de esta información' }),
        el('ul', null,
          el('li', { text: 'Se analiza una muestra de 5 fotos por día, no todas.' }),
          el('li', { text: 'La IA puede equivocarse, sobre todo con personas lejanas o fotos borrosas.' }),
          el('li', { text: 'La cámara no ve todo el terreno: puede haber personas fuera de cuadro.' }),
          el('li', { text: 'Ante una situación de riesgo, lo que corresponde es una inspección en sitio por parte de la institución responsable.' })
        )
      ),
      el('p', { class: 'dv-fuente' }, 'Fuente: análisis con Gemini de la CGR (obrapublica.info, ene–abr 2026) y del Grupo 3 (desde abr 2026). ',
        el('a', { href: '#transparencia', text: 'Ver procedencia' })),
      ui.tabla
    );
    V.montarFiltro(contenedor, 'dv-filtro-seguridad');
  }

  function contar(regs, campo) {
    const c = Object.fromEntries(CATEGORIAS.map(x => [x.id, 0]));
    regs.forEach(r => { c[categoria(r, campo)] += 1; });
    return c;
  }

  function actualizarTarjetas(regs) {
    const tarjetas = EQUIPOS.map(eq => {
      const c = contar(regs, eq.campo);
      const observados = c.si + c.parcial + c.no;
      const analizados = observados + c.nodet;
      const ultimo = [...regs].reverse().find(r => ['si', 'parcial', 'no'].includes(categoria(r, eq.campo)));
      const ultimaCat = ultimo ? cat(categoria(ultimo, eq.campo)) : null;
      return el('article', { class: `dv-tarjeta dv-tarjeta-equipo${ultimaCat ? ' dv-borde-' + ultimaCat.id : ''}` },
        el('span', { text: eq.nombre }),
        el('strong', null,
          ultimaCat ? el('span', { class: `dv-icono-estado dv-s-${ultimaCat.id}`, 'aria-hidden': 'true', text: ultimaCat.simbolo }) : null,
          ultimaCat ? ultimaCat.corto : 'Sin observaciones'),
        el('p', { text: ultimo ? `Última observación: ${V.fmtFecha(ultimo.fecha)}.` : 'No hay días en que se haya podido observar en este periodo.' }),
        el('p', { class: 'dv-mini', text: observados
          ? `Se pudo observar en ${V.plural(observados, 'día', 'días')} de ${V.fmtNum(analizados)} analizados con IA: ${c.si} sí, ${c.parcial} parcial, ${c.no} no.`
          : `De ${V.plural(analizados, 'día analizado', 'días analizados')} con IA, en ninguno se pudo ver.` })
      );
    });
    tarjetas.push(el('article', { class: 'dv-tarjeta dv-tarjeta-equipo dv-borde-sinanalisis' },
      el('span', { text: 'Arnés (trabajo en altura)' }),
      el('strong', null, el('span', { class: 'dv-icono-estado dv-s-sinanalisis', 'aria-hidden': 'true', text: '?' }), 'Sin datos publicados'),
      el('p', { text: 'Gemini evalúa el arnés, pero ese dato todavía no se incluye en los datos que alimentan la plataforma.' }),
      el('p', { class: 'dv-mini', text: 'Pendiente: agregarlo al proceso de datos para poder mostrarlo.' })
    ));
    ui.tarjetas.replaceChildren(...tarjetas);

    const total = regs.length;
    const cc = contar(regs, 'casco');
    const ch = contar(regs, 'chaleco');
    const obsC = cc.si + cc.parcial + cc.no, obsH = ch.si + ch.parcial + ch.no;
    ui.titular.textContent = total
      ? `En este periodo se pudo observar el casco en ${V.fmtNum(obsC)} de ${V.plural(total, 'día', 'días')} y el chaleco en ${V.fmtNum(obsH)}. `
        + (obsC ? `Cuando se pudo ver, el uso del casco fue completo en ${pctDe(cc.si, obsC)} % de los días y parcial en ${pctDe(cc.parcial, obsC)} %. ` : '')
        + 'Los demás días no hay evidencia suficiente: eso no significa que el equipo no se usara.'
      : 'No hay días en el periodo elegido.';
  }
  const pctDe = (n, d) => (d ? Math.round((n / d) * 100) : 0);

  function actualizarLeyenda() {
    ui.leyenda.replaceChildren(...CATEGORIAS.map(c => el('span', { class: 'dv-ley-item' },
      el('span', { class: `dv-muestra dv-s-${c.id}`, 'aria-hidden': 'true' }), `${c.simbolo} ${c.texto}`)));
  }

  function patron(id, color) {
    if (id === 'nodet') return { shape: '/', fgcolor: color, bgcolor: 'rgba(0,0,0,0)', size: 6, solidity: 0.35 };
    if (id === 'sinanalisis') return { shape: '.', fgcolor: color, bgcolor: 'rgba(0,0,0,0)', size: 6, solidity: 0.3 };
    return undefined;
  }

  function dibujarBarras(regs) {
    const c = V.colores();
    const colores = colorCat(c);
    const nombres = EQUIPOS.map(e => e.nombre);
    const conteos = EQUIPOS.map(e => contar(regs, e.campo));
    const total = regs.length || 1;
    const trazas = CATEGORIAS.map(cg => {
      const vals = conteos.map(x => x[cg.id]);
      const lleno = !patron(cg.id);
      return {
        type: 'bar', orientation: 'h', name: cg.texto, y: nombres, x: vals, width: 0.5,
        marker: { color: lleno ? colores[cg.id] : 'rgba(0,0,0,0)', line: { color: V.colores().fondo, width: 2 }, pattern: patron(cg.id, colores[cg.id]) },
        // Texto dentro solo si cabe (≥ 12 % de la barra); si no, queda en el tooltip y en la tabla.
        text: vals.map(v => (v / total >= (V.esMovil() ? 0.2 : 0.12) ? `${cg.simbolo} ${v}` : '')),
        textposition: 'inside', insidetextanchor: 'middle', textangle: 0,
        textfont: { color: lleno ? (cg.id === 'parcial' ? '#232323' : '#FFFFFF') : c.texto, size: 14 },
        hovertext: vals.map((v, i) => `<b>${nombres[i]} · ${cg.texto}</b><br>${v} de ${regs.length} días (${pctDe(v, regs.length)} %)<br>${cg.explicacion}`),
        hovertemplate: '%{hovertext}<extra></extra>'
      };
    });
    ui.barras.setAttribute('aria-label', `Barras apiladas por equipo. ${EQUIPOS.map((e, i) => `${e.nombre}: ${CATEGORIAS.map(cg => `${cg.texto} ${conteos[i][cg.id]}`).join(', ')}`).join('. ')}.`);
    return V.dibujar(ui.barras, trazas, V.baseLayout({
      barmode: 'stack', height: 190, margin: { l: 10, r: 10, t: 6, b: 30 }, hovermode: 'closest',
      xaxis: { range: [0, regs.length || 1], fixedrange: true, gridcolor: c.rejilla, tickfont: { color: c.textoSuave }, title: { text: 'días', font: { size: 14, color: c.textoSuave } }, zeroline: false },
      yaxis: { autorange: 'reversed', fixedrange: true, automargin: true, tickfont: { color: c.texto } }
    }));
  }

  function dibujarMeses(regs) {
    const c = V.colores();
    const colores = colorCat(c);
    const mesesUnicos = [...new Set(regs.map(r => r.fecha.slice(0, 7)))];
    // Un mes es incompleto cuando el periodo mostrado no cubre todos sus días (p. ej. julio de 2026 solo tiene 2).
    const diasDelMes = m => new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0).getDate();
    const diasConRegistro = m => regs.filter(r => r.fecha.startsWith(m)).length;
    const incompleto = m => diasConRegistro(m) < diasDelMes(m);
    const etiqueta = m => V.fmtFecha(`${m}-01`, { month: 'short' }).replace('.', '') + (m.endsWith('-01') || m === mesesUnicos[0] ? ` ${m.slice(2, 4)}` : '') + (incompleto(m) ? '*' : '');
    const trazas = [];
    EQUIPOS.forEach((eq, i) => {
      CATEGORIAS.forEach(cg => {
        const vals = mesesUnicos.map(m => regs.filter(r => r.fecha.startsWith(m) && categoria(r, eq.campo) === cg.id).length);
        trazas.push({
          type: 'bar', name: cg.texto, x: mesesUnicos.map(etiqueta), y: vals, xaxis: i ? 'x2' : 'x', yaxis: i ? 'y2' : 'y',
          marker: { color: patron(cg.id) ? 'rgba(0,0,0,0)' : colores[cg.id], line: { color: c.fondo, width: 1 }, pattern: patron(cg.id, colores[cg.id]) },
          hovertext: vals.map((v, j) => {
            const m = mesesUnicos[j], total = diasConRegistro(m);
            return `<b>${eq.nombre} · ${V.fmtMes(m + '-01')}</b><br>${cg.simbolo} ${cg.texto}: ${v} de ${total} días (${pctDe(v, total)} %)`
              + (incompleto(m) ? `<br><i>Mes incompleto: solo ${total} de ${diasDelMes(m)} días en el periodo</i>` : '');
          }),
          hovertemplate: '%{hovertext}<extra></extra>'
        });
      });
    });
    const movil = V.esMovil();
    const eje = (dominio, ancla) => ({ domain: dominio, fixedrange: true, anchor: ancla, tickfont: { color: c.textoSuave }, linecolor: c.eje, type: 'category' });
    const ejeY = (dominio, ancla) => ({ domain: dominio, fixedrange: true, anchor: ancla, gridcolor: c.rejilla, tickfont: { color: c.textoSuave }, tickformat: 'd', nticks: 4 });
    const layout = V.baseLayout({
      barmode: 'stack', bargap: 0.3, height: movil ? 520 : 300, hovermode: 'closest',
      margin: { l: 36, r: 10, t: 28, b: 40 },
      annotations: EQUIPOS.map((eq, i) => ({
        text: `<b>${eq.nombre}</b>`, showarrow: false, xref: 'paper', yref: 'paper', xanchor: 'left', yanchor: 'bottom',
        x: movil ? 0 : (i ? 0.53 : 0), y: movil ? (i ? 0.43 : 1) : 1, font: { size: 14, color: c.texto }
      }))
    });
    if (movil) {
      Object.assign(layout, { xaxis: eje([0, 1], 'y'), yaxis: ejeY([0.6, 0.97], 'x'), xaxis2: eje([0, 1], 'y2'), yaxis2: ejeY([0, 0.4], 'x2') });
    } else {
      Object.assign(layout, { xaxis: eje([0, 0.47], 'y'), yaxis: ejeY([0, 0.93], 'x'), xaxis2: eje([0.53, 1], 'y2'), yaxis2: ejeY([0, 0.93], 'x2') });
    }
    const parciales = mesesUnicos.filter(incompleto);
    if (ui.mesesNota) ui.mesesNota.textContent = parciales.length
      ? `* Mes incompleto en el periodo mostrado: ${parciales.map(m => `${V.fmtMes(m + '-01')} (${diasConRegistro(m)} de ${diasDelMes(m)} días)`).join(', ')}. Compare esos meses por porcentaje, no por número de días.`
      : '';
    ui.meses.setAttribute('aria-label', 'Columnas apiladas por mes para casco y chaleco. Los valores están en la tabla de datos.');
    return V.dibujar(ui.meses, trazas, layout);
  }

  function actualizarTabla(regs) {
    const meses = [...new Set(regs.map(r => r.fecha.slice(0, 7)))];
    const filas = [];
    meses.forEach(m => EQUIPOS.forEach(eq => {
      const c = contar(regs.filter(r => r.fecha.startsWith(m)), eq.campo);
      const total = regs.filter(r => r.fecha.startsWith(m)).length;
      filas.push([`${V.fmtMes(m + '-01')} · ${eq.nombre}`, ...CATEGORIAS.map(cg => `${c[cg.id]} (${pctDe(c[cg.id], total)} %)`)]);
    }));
    ui.tabla.replaceChildren(V.tablaDatos('Días por estado de uso de equipo, por mes', ['Mes y equipo', ...CATEGORIAS.map(c => c.texto)], filas));
  }

  function render(contenedor, { motivo }) {
    if (!ui || !contenedor.contains(ui.barras)) { construir(contenedor); motivo = 'datos'; }
    if (motivo === 'dia') return; // la selección de un día no cambia este panel
    const regs = V.registrosEnRango();
    actualizarTarjetas(regs);
    actualizarLeyenda();
    const meses = [...new Set(
      regs.map(r => r.fecha.slice(0, 7))
    )];

    const mesesCasco = meses.filter(m =>
      regs.some(r => r.fecha.startsWith(m) &&
        ['si', 'parcial', 'no'].includes(categoria(r, 'casco')))
    ).length;

    const mesesChaleco = meses.filter(m =>
      regs.some(r => r.fecha.startsWith(m) &&
        ['si', 'parcial', 'no'].includes(categoria(r, 'chaleco')))
    ).length;

    ui.respuestaMeses.textContent = meses.length
      ? `Se pudo observar el casco en ${mesesCasco} de ${meses.length} meses y el chaleco en ${mesesChaleco}. No todos los meses tienen la misma cantidad de evidencia.`
      : 'No hay registros en el periodo seleccionado.';

    if (ui.barras.closest('.dv-usabilidad-detalle')?.open) {
      dibujarBarras(regs);
    }

    if (ui.meses.closest('.dv-usabilidad-detalle')?.open) {
      dibujarMeses(regs);
    }
    actualizarTabla(regs);
  }

  V.registrar('seguridad', CONTENEDOR, render);
})();
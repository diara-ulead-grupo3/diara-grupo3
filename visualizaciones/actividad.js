/*
 * dIAra · Grupo 3 · Visualización 1: actividad detectada por día
 * Responsable: Carmen Casco García (rama: visualizaciones)
 *
 * Dos paneles con la misma escala de tiempo (en lugar de un gráfico con dos ejes):
 *   1. Máximo de personas visibles en una misma foto.
 *   2. Maquinaria observada.
 *   + una franja con el estado del día.
 * Los días sin información se dibujan con textura gris y nunca como "0".
 */
'use strict';

(function () {
  const V = window.DiaraViz;
  if (!V) { console.error('[actividad] Falta visualizaciones/comun.js'); return; }
  const { el } = V;
  const CONTENEDOR = 'grafico-actividad';

  let ui = null;

  function construir(contenedor) {
    contenedor.replaceChildren();
    contenedor.classList.add('dv-modulo');
    ui = {
      titular: el('p', { class: 'dv-titular', 'aria-live': 'polite' }),
      tarjetas: el('div', { class: 'dv-tarjetas' }),
      leyenda: el('div', { class: 'dv-leyenda', 'aria-label': 'Leyenda del gráfico' }),
      grafico: el('div', { class: 'dv-grafico dv-grafico-actividad', role: 'img', 'aria-label': 'Gráfico de actividad diaria' }),
      seleccion: el('div', { class: 'dv-seleccion', 'aria-live': 'polite' }),
      maquinaria: el('div', { class: 'dv-grafico dv-grafico-chico', role: 'img' }),
      maquinariaSub: el('p', { class: 'dv-nota' }),
      maquinariaTabla: el('div'),
      semana: el('div', { class: 'dv-grafico dv-grafico-chico', role: 'img' }),
      semanaSub: el('p', { class: 'dv-nota' }),
      semanaTabla: el('div'),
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

    contenedor.append(
      el('header', { class: 'dv-encabezado' },
        el('p', { class: 'eyebrow', text: 'Visualización 1 · Actividad detectada' }),
        el('h2', { text: '¿Cuándo se observó trabajo en la obra?' }),
        el('p', { class: 'dv-subtitulo', text: 'Personas y maquinaria vistas en las fotos de la cámara, día por día. Indican presencia de trabajo, no cuánto se ha construido.' })
      ),
      ui.titular,
      verMas('Ver gr\u00e1fico de actividad diaria',
        ui.tarjetas, ui.leyenda, ui.grafico, ui.seleccion),
      el('div', { class: 'dv-secundarios' },
        el('article', { class: 'dv-tarjeta-grafico' },
          el('h3', { text: '¿Qué maquinaria se ve con más frecuencia?' }), ui.maquinariaSub,
          verMas('Ver gr\u00e1fico y datos',
            ui.maquinaria, ui.maquinariaTabla)),
        el('article', { class: 'dv-tarjeta-grafico' },
          el('h3', { text: '¿Se trabaja también los fines de semana?' }), ui.semanaSub,
          verMas('Ver gr\u00e1fico y datos',
            ui.semana, ui.semanaTabla))
      ),
      el('details', { class: 'dv-detalles dv-como-leer' },
        el('summary', { text: '¿Cómo leer este gráfico?' }),
        el('ul', null,
          el('li', null, el('strong', { text: 'Personas: ' }), 'es el mayor número de personas que se vio en una misma foto ese día, no el total de trabajadores.'),
          el('li', null, el('strong', { text: 'Maquinaria: ' }), 'con Gemini es la cantidad de tipos de maquinaria distintos (andamios, grúa, retroexcavadora…). Con el modelo abierto solo se reconocen camiones.'),
          el('li', null, el('strong', { text: 'Barras claras: ' }), 'conteos del modelo abierto YOLO11s, que suele contar menos personas que Gemini. No conviene comparar su altura con la de las barras oscuras.'),
          el('li', null, el('strong', { text: 'Columnas grises con rayas: ' }), 'días en que las fotos no sirven o no llegaron. No hay forma de saber qué pasó, así que no se dibuja ningún valor (no es lo mismo que cero).'),
          el('li', null, el('strong', { text: 'Raya corta sobre la línea base: ' }), 'el día sí se pudo analizar y se contaron 0.'),
          el('li', null, 'La cámara solo toma fotos de 6 a. m. a 5 p. m. y no cubre todo el terreno.'),
          el('li', null, 'Seleccione un día y pulse Ver resumen del día.')
        )
      ),
      el('p', { class: 'dv-fuente' },
        'Fuente: fotos de la cámara dIAra (CGR), procesadas por el Grupo 3 con control de calidad OpenCV, YOLO11s y Gemini. ',
        el('a', { href: '#transparencia', text: 'Ver procedencia de los datos' })
      ),
      ui.tabla
    );
    V.montarFiltro(contenedor, 'dv-filtro-actividad');
  }

  /* ---------- Textos y tarjetas ---------- */
  function actualizarTextos(regs) {
    const r = V.resumenRango(regs);
    const pct = n => (r.total ? Math.round((n / r.total) * 100) : 0);
    const fuentes = new Set(regs.filter(V.conteosConocidos).map(x => (V.esGemini(x) ? 'g' : 'y')));

    let texto = r.total
      ? `Se observ\u00f3 actividad en ${V.fmtNum(r.conActividad)} de ${V.fmtNum(r.total)} d\u00edas registrados (${pct(r.conActividad)} %).`
      : 'No hay registros en el periodo seleccionado.';

    if (r.desconocidos) {
      texto += ` En ${V.fmtNum(r.desconocidos)} d\u00edas no hay evidencia suficiente para saber si hubo trabajo.`;
    }


    if (r.total > 0 && r.desconocidos === r.total) {
      texto = `No hay evidencia suficiente para determinar si hubo trabajo en los ${V.fmtNum(r.total)} d\u00edas registrados del periodo seleccionado.`;
    }

    ui.titular.textContent = texto;

    const conocidos = regs.filter(x => V.conteosConocidos(x) && Number.isFinite(x.personas_detectadas));
    const pico = conocidos.reduce((a, b) => (b.personas_detectadas > (a ? a.personas_detectadas : -1) ? b : a), null);
    const tarjetas = [
      ['Días con actividad observada', V.fmtNum(r.conActividad), `de ${V.plural(r.total, 'día', 'días')} del periodo; ${V.fmtNum(r.conteo.con_actividad_baja_calidad)} con fotos de baja calidad.`],
      ['Días sin información suficiente', V.fmtNum(r.desconocidos), `${V.fmtNum(r.conteo.no_se_puede_saber)} con fotos inservibles y ${V.fmtNum(r.conteo.sin_datos)} sin fotos. No implica que la obra estuviera detenida.`],
      ['Más personas en una misma foto', pico ? V.fmtNum(pico.personas_detectadas) : '—', pico ? `${V.fmtFecha(pico.fecha)} · ${V.fuenteCorta(pico)}.` : 'No hay días con conteos en este periodo.'],
      ['Días sin actividad visible', V.fmtNum(r.conteo.sin_actividad_visible), 'No se observó trabajo en las imágenes. Esto no demuestra que la obra estuviera detenida.']
    ];
    ui.tarjetas.replaceChildren(...tarjetas.map(([t, v, c]) => el('article', { class: 'dv-tarjeta' }, el('span', { text: t }), el('strong', { text: v }), el('p', { text: c }))));
  }

  function actualizarLeyenda() {
    const item = (clase, texto) => el('span', { class: 'dv-ley-item' }, el('span', { class: `dv-muestra ${clase}`, 'aria-hidden': 'true' }), texto);
    ui.leyenda.replaceChildren(
      el('div', { class: 'dv-ley-grupo' },
        el('span', { class: 'dv-ley-titulo', text: 'Barras' }),
        item('dv-m-fuerte', 'Conteo de Gemini'),
        item('dv-m-suave', 'Conteo del modelo abierto (cuenta menos)'),
        item('dv-m-cero', 'Se analizó y se contaron 0')
      ),
      el('div', { class: 'dv-ley-grupo' },
        el('span', { class: 'dv-ley-titulo', text: 'Sin información' }),
        item('dv-m-desconocido', 'No se puede saber (fotos inservibles)'),
        item('dv-m-sinfotos', 'Sin fotos')
      ),
      el('div', { class: 'dv-ley-grupo' },
        el('span', { class: 'dv-ley-titulo', text: 'Franja: estado del día' }),
        V.ORDEN_ESTADOS.map(k => item(`dv-m-${k}`, `${V.ESTADOS[k].simbolo} ${V.ESTADOS[k].corto}`))
      )
    );
  }

  /* ---------- Ejes de fecha en español (Plotly no trae el idioma) ---------- */
  function marcasFecha(desde, hasta) {
    const dias = V.diasEntre(desde, hasta);
    const vals = [], textos = [];
    if (dias > 75) {
      const d = V.aFecha(desde); d.setDate(1);
      const paso = dias > 250 && V.esMovil() ? 2 : 1;
      let i = 0;
      while (V.aIso(d) <= hasta) {
        const iso = V.aIso(d);
        if (iso >= desde && i % paso === 0) {
          vals.push(iso);
          const mes = V.fmtFecha(iso, { month: 'short' }).replace('.', '');
          textos.push(d.getMonth() === 0 || vals.length === 1 ? `${mes}<br>${d.getFullYear()}` : mes);
        }
        if (iso >= desde) i += 1;
        d.setMonth(d.getMonth() + 1);
      }
    } else {
      const paso = dias > 35 ? 14 : 7;
      const n = dias <= 10 ? 1 : paso;
      for (let iso = desde; iso <= hasta; iso = V.sumarDias(iso, n)) {
        vals.push(iso);
        textos.push(V.fmtFecha(iso, { day: 'numeric', month: 'short' }).replace('.', ''));
      }
    }
    return { vals, textos };
  }

  /* ---------- Gráfico ---------- */
  function hoverDia(r) {
    const e = V.ESTADOS[r.estado_dia];
    const partes = [`<b>${V.fmtFecha(r.fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b>`, `${e ? e.simbolo + ' ' + e.largo : 'Sin clasificación'}`];
    if (V.conteosConocidos(r)) {
      partes.push(`Personas (máx. en una foto): <b>${r.personas_detectadas ?? 'sin dato'}</b>`);
      partes.push(V.esGemini(r)
        ? `Tipos de maquinaria: <b>${r.maquinaria_detectada ?? 'sin dato'}</b>`
        : `Camiones (modelo abierto): <b>${r.maquinaria_detectada ?? 'sin dato'}</b>`);
      partes.push(`Fuente: ${V.fuenteCorta(r)}`);
    } else {
      partes.push('No se muestran conteos: las fotos no permiten saber si hubo trabajo.');
    }
    partes.push(`Fotos útiles: ${r.n_fotos_usables ?? 0} de ${r.n_fotos ?? 0}`);
    return partes.join('<br>');
  }

  function dibujarGrafico(regs) {
    const c = V.colores();
    const movil = V.esMovil();
    const ancho = V.DIA_MS * 0.8;
    const conocidos = regs.filter(V.conteosConocidos);
    const desconocidos = regs.filter(r => r.estado_dia === 'no_se_puede_saber');
    const sinFotos = regs.filter(r => r.estado_dia === 'sin_datos');
    const maxP = Math.max(4, ...conocidos.map(r => r.personas_detectadas || 0));
    const maxM = Math.max(4, ...conocidos.map(r => r.maquinaria_detectada || 0));
    const topeP = Math.ceil(maxP * 1.15), topeM = Math.ceil(maxM * 1.15);

    const hover = rs => rs.map(hoverDia);
    const barras = (rs, campo, eje, color, nombre) => ({
      type: 'bar', name: nombre, x: rs.map(r => r.fecha), y: rs.map(r => r[campo]), yaxis: eje, width: ancho,
      marker: { color, line: { width: 0 }, cornerradius: 3 }, customdata: rs.map(r => r.fecha),
      hovertext: hover(rs), hovertemplate: '%{hovertext}<extra></extra>'
    });
    const textura = (rs, eje, tope, color, forma, nombre) => ({
      type: 'bar', name: nombre, x: rs.map(r => r.fecha), y: rs.map(() => tope), yaxis: eje, width: V.DIA_MS,
      marker: { color: 'rgba(0,0,0,0)', line: { width: 0 }, pattern: { shape: forma, fgcolor: color, bgcolor: 'rgba(0,0,0,0)', size: 6, solidity: 0.35 } },
      customdata: rs.map(r => r.fecha), hovertext: hover(rs), hovertemplate: '%{hovertext}<extra></extra>'
    });
    const ceros = (campo, eje) => {
      const rs = conocidos.filter(r => r[campo] === 0);
      return {
        type: 'scatter', mode: 'markers', x: rs.map(r => r.fecha), y: rs.map(() => 0), yaxis: eje, cliponaxis: false,
        marker: { symbol: 'line-ew', size: 9, line: { width: 2, color: c.textoSuave } },
        customdata: rs.map(r => r.fecha), hovertext: hover(rs), hovertemplate: '%{hovertext}<extra></extra>'
      };
    };
    const gem = conocidos.filter(V.esGemini), yolo = conocidos.filter(r => !V.esGemini(r));
    const colorEstado = { con_actividad: c.fuerte, con_actividad_baja_calidad: c.suave, sin_actividad_visible: c.alerta, no_se_puede_saber: c.desconocido, sin_datos: c.sinFotos };
    const formaEstado = { no_se_puede_saber: '/', sin_datos: 'x' };

    const trazas = [
      textura(desconocidos, 'y', topeP, c.desconocido, '/', 'No se puede saber'),
      textura(sinFotos, 'y', topeP, c.sinFotos, 'x', 'Sin fotos'),
      textura(desconocidos, 'y2', topeM, c.desconocido, '/', 'No se puede saber'),
      textura(sinFotos, 'y2', topeM, c.sinFotos, 'x', 'Sin fotos'),
      barras(gem, 'personas_detectadas', 'y', c.fuerte, 'Personas (Gemini)'),
      barras(yolo, 'personas_detectadas', 'y', c.suave, 'Personas (modelo abierto)'),
      barras(gem, 'maquinaria_detectada', 'y2', c.fuerte, 'Tipos de maquinaria (Gemini)'),
      barras(yolo, 'maquinaria_detectada', 'y2', c.suave, 'Camiones (modelo abierto)'),
      ceros('personas_detectadas', 'y'),
      ceros('maquinaria_detectada', 'y2'),
      ...V.ORDEN_ESTADOS.map(k => {
        const rs = regs.filter(r => r.estado_dia === k);
        const forma = formaEstado[k];
        return {
          type: 'bar', name: V.ESTADOS[k].corto, x: rs.map(r => r.fecha), y: rs.map(() => 1), yaxis: 'y3', width: V.DIA_MS,
          marker: forma
            ? { color: 'rgba(0,0,0,0)', line: { width: 0 }, pattern: { shape: forma, fgcolor: colorEstado[k], bgcolor: 'rgba(0,0,0,0)', size: 5, solidity: 0.45 } }
            : { color: colorEstado[k], line: { width: 0 } },
          customdata: rs.map(r => r.fecha), hovertext: hover(rs), hovertemplate: '%{hovertext}<extra></extra>'
        };
      })
    ];

    const marcas = marcasFecha(V.estado.desde, V.estado.hasta);
    const rango = [V.sumarDias(V.estado.desde, -1) + ' 12:00', V.sumarDias(V.estado.hasta, 0) + ' 12:00'];
    const ejeY = (dominio, tope) => ({
      domain: dominio, range: [0, tope], fixedrange: true, rangemode: 'tozero', tickformat: 'd', nticks: 4,
      gridcolor: c.rejilla, gridwidth: 1, zeroline: true, zerolinecolor: c.eje, zerolinewidth: 1,
      tickfont: { color: c.textoSuave }, automargin: true
    });
    const titulo = (texto, y) => ({
      xref: 'paper', yref: 'paper', x: 0, y, xanchor: 'left', yanchor: 'bottom', showarrow: false, align: 'left',
      text: `<b>${texto}</b>`, font: { size: V.textoGrande() ? 16 : 14, color: c.texto }
    });
    const anotaciones = [
      titulo(movil ? 'Personas (máx. en una foto)' : 'Personas: máximo visible en una misma foto', 1.0),
      titulo(movil ? 'Maquinaria' : 'Maquinaria: tipos distintos (Gemini) o camiones (modelo abierto)', 0.475),
      titulo('Estado del día', 0.095)
    ];
    // Anotación narrativa: el día con más personas del periodo.
    const pico = gem.concat(yolo).reduce((a, b) => ((b.personas_detectadas || 0) > (a ? a.personas_detectadas || 0 : -1) ? b : a), null);
    if (pico && pico.personas_detectadas > 0) {
      anotaciones.push({
        x: pico.fecha, y: pico.personas_detectadas, xref: 'x', yref: 'y', showarrow: true, arrowhead: 0, arrowwidth: 1, arrowcolor: c.textoSuave,
        ax: 0, ay: -22, text: `Máx.: ${pico.personas_detectadas} · ${V.fmtFecha(pico.fecha, { day: 'numeric', month: 'short' }).replace('.', '')}`,
        font: { size: V.textoGrande() ? 15 : 13.5, color: c.texto }, bgcolor: c.fondo, borderpad: 2
      });
    }
    // Hito de la cámara invertida (alerta de los datos), si cae en el periodo.
    const formas = [];
    const invertida = V.estado.alertas.find(a => /invertida/i.test(a.titulo || ''));
    if (invertida && invertida.desde >= V.estado.desde && invertida.desde <= V.estado.hasta && !movil) {
      formas.push({ type: 'line', xref: 'x', yref: 'paper', x0: invertida.desde, x1: invertida.desde, y0: 0.13, y1: 0.99, line: { color: c.textoSuave, width: 1, dash: 'dot' } });
      anotaciones.push({ x: invertida.desde, xref: 'x', yref: 'paper', y: 0.965, yanchor: 'bottom', xanchor: 'left', showarrow: false, text: ' Cámara de cabeza desde aquí', font: { size: 13.5, color: c.textoSuave }, bgcolor: c.fondo });
    }
    const sel = V.estado.fechaSeleccionada;
    if (sel && sel >= V.estado.desde && sel <= V.estado.hasta) {
      formas.push({ type: 'rect', xref: 'x', yref: 'paper', x0: V.sumarDias(sel, -1) + ' 12:00', x1: sel + ' 12:00', y0: 0, y1: 1, fillcolor: 'rgba(0,0,0,0)', line: { color: c.seleccion, width: 2 } });
    }

    const layout = V.baseLayout({
      barmode: 'overlay', bargap: 0, height: movil ? 470 : 520,
      margin: { l: 36, r: 12, t: 30, b: 50 },
      hovermode: 'closest',
      xaxis: {
        type: 'date', range: rango, anchor: 'y3', fixedrange: true, showgrid: false,
        tickvals: marcas.vals, ticktext: marcas.textos, tickfont: { color: c.textoSuave }, ticks: 'outside', ticklen: 4, tickcolor: c.eje,
        linecolor: c.eje
      },
      yaxis: ejeY([0.58, 0.96], topeP),
      yaxis2: ejeY([0.16, 0.435], topeM),
      yaxis3: { domain: [0, 0.075], range: [0, 1], visible: false, fixedrange: true },
      annotations: anotaciones,
      shapes: formas
    });

    return V.dibujar(ui.grafico, trazas, layout, p => {
      const fecha = String(p.customdata || p.x).slice(0, 10);
      V.seleccionarDia(fecha, 'actividad');
    });
  }

  /* ---------- Gráficos complementarios ---------- */
  function barrasHorizontales(div, etiquetas, valores, textos, hovers, color, alto) {
    const panel = div.closest('.dv-usabilidad-detalle');
    if (panel && !panel.open) return Promise.resolve();
    const c = V.colores();
    const maximo = Math.max(1, ...valores);
    return V.dibujar(div, [{
      type: 'bar', orientation: 'h', y: etiquetas, x: valores, width: 0.62,
      marker: { color, line: { width: 0 }, cornerradius: 4 },
      text: textos, textposition: 'outside', cliponaxis: false, textfont: { color: c.texto },
      hovertext: hovers, hovertemplate: '%{hovertext}<extra></extra>'
    }], V.baseLayout({
      height: V.esMovil()
        ? Math.max(alto, etiquetas.length * 44 + 24)
        : alto,
      margin: {
        l: 8,
        r: V.esMovil() ? 54 : 110,
        t: 12,
        b: 12
      },
      xaxis: { visible: false, range: [0, maximo * 1.05], fixedrange: true },
      yaxis: { autorange: 'reversed', fixedrange: true, automargin: true, tickfont: { color: c.texto }, ticks: '', showline: false }
    }));
  }

  function dibujarMaquinaria(regs) {
    const c = V.colores();
    const conLista = regs.filter(r => V.esGemini(r) && V.conteosConocidos(r));
    const cuenta = new Map();
    conLista.forEach(r => new Set((r.maquinaria_lista || []).map(V.normalizarMaquina)).forEach(m => cuenta.set(m, (cuenta.get(m) || 0) + 1)));
    let filas = [...cuenta.entries()].sort((a, b) => b[1] - a[1]);
    if (filas.length > 7) {
      const resto = new Set(filas.slice(6).map(f => f[0]));
      const diasOtros = conLista.filter(r => (r.maquinaria_lista || []).some(m => resto.has(V.normalizarMaquina(m)))).length;
      filas = filas.slice(0, 6).concat([[`Otros (${resto.size} tipos)`, diasOtros]]);
    }
    if (!conLista.length || !filas.length) {
      ui.maquinariaSub.textContent = 'En este periodo no hay días analizados con Gemini, que es la única fuente que identifica tipos de maquinaria.';
      ui.maquinaria.replaceChildren(); ui.maquinariaTabla.replaceChildren();
      if (V.hayPlotly()) window.Plotly.purge(ui.maquinaria);
      ui.maquinaria.style.height = '';
      ui.maquinaria.style.minHeight = '0';

      return;
    }
    ui.maquinariaSub.textContent =
      `El tipo de maquinaria m\u00e1s observado fue ${filas[0][0]}, presente en ${filas[0][1]} de ${conLista.length} d\u00edas analizados con Gemini. Los d\u00edas analizados solo con el modelo abierto no se incluyen.`;
    const pct = n => Math.round((n / conLista.length) * 100);
    const esOtros = f => f[0].startsWith('Otros');
    barrasHorizontales(ui.maquinaria, filas.map(f => f[0]), filas.map(f => f[1]),
      filas.map(f => `${f[1]} días`),
      filas.map(f => `<b>${f[0]}</b><br>${esOtros(f) ? 'Alguno de estos tipos aparece en ' : 'Aparece en '}${f[1]} de ${conLista.length} días (${pct(f[1])} %)`),
      c.fuerte, Math.max(200, filas.length * 38 + 20));
    ui.maquinaria.setAttribute('aria-label', `Barras horizontales: maquinaria más frecuente. ${filas.map(f => `${f[0]}: ${f[1]} días`).join('; ')}.`);
    ui.maquinariaTabla.replaceChildren(V.tablaDatos('Días en que apareció cada tipo de maquinaria', ['Tipo de maquinaria', 'Días', '% de días analizados'], filas.map(f => [f[0], String(f[1]), `${pct(f[1])} %`])));
  }


  function dibujarSemana(regs) {
    const c = V.colores();

    const nombres = [
      'Lunes', 'Martes', 'Mi\u00e9rcoles',
      'Jueves', 'Viernes', 'S\u00e1bado', 'Domingo'
    ];

    const base = nombres.map(() => ({
      util: 0,
      activo: 0,
      sinInfo: 0
    }));

    regs.forEach(r => {
      const i = (V.aFecha(r.fecha).getDay() + 6) % 7;

      if (V.conteosConocidos(r)) {
        base[i].util += 1;

        if (r.estado_dia !== 'sin_actividad_visible') {
          base[i].activo += 1;
        }
      } else {
        base[i].sinInfo += 1;
      }
    });

    // Sin evidencia no equivale a cero actividad.

    const pct = b => b.util
      ? Math.round((b.activo / b.util) * 100)
      : null;

    const porcentajeTexto = b => b.util
      ? `${pct(b)} %`
      : 'Sin informaci\u00f3n';

    const totalUtil = base.reduce(
      (total, b) => total + b.util,
      0
    );

    const finde = base.slice(5).reduce(
      (total, b) => ({
        util: total.util + b.util,
        activo: total.activo + b.activo
      }),
      { util: 0, activo: 0 }
    );

    ui.semanaSub.textContent = finde.util
      ? `Se observ\u00f3 actividad en ${finde.activo} de ${finde.util} d\u00edas de fin de semana que pudimos evaluar. Los d\u00edas sin evidencia suficiente no se incluyen.`
      : 'No hay evidencia suficiente de fines de semana en este periodo.';

    ui.semanaTabla.replaceChildren(
      V.tablaDatos(
        'Actividad por d\u00eda de la semana',
        [
          'D\u00eda',
          'Con actividad',
          'D\u00edas evaluables',
          'Porcentaje',
          'Sin informaci\u00f3n'
        ],
        base.map((b, i) => [
          nombres[i],
          b.util
            ? String(b.activo)
            : 'Sin informaci\u00f3n',
          String(b.util),
          porcentajeTexto(b),
          String(b.sinInfo)
        ]),
        'Sin informaci\u00f3n significa que no hay d\u00edas evaluables para calcular el porcentaje. No equivale a 0 %.'
      )
    );

    ui.semana.setAttribute(
      'aria-label',
      nombres.map((nombre, i) =>
        `${nombre}: ${porcentajeTexto(base[i])}`
      ).join('; ')
    );

    if (!totalUtil) {

      if (V.hayPlotly()) {
        window.Plotly.purge(ui.semana);
      }

      ui.semana.replaceChildren(
        el('p', {
          class: 'dv-nota',
          text: 'No hay evidencia suficiente para calcular los porcentajes en este periodo.'
        })
      );

      ui.semana.style.height = '';
      ui.semana.style.minHeight = '0';

      return;
    }

    barrasHorizontales(
      ui.semana,
      nombres,
      base.map(pct),

      base.map(b =>
        b.util
          ? `${pct(b)} %`
          : ''
      ),

      base.map((b, i) =>
        b.util
          ? `${nombres[i]}: actividad observada en ${b.activo} de ${b.util} d\u00edas evaluables (${pct(b)} %).`
          : `${nombres[i]}: sin evidencia suficiente para calcular un porcentaje.`
      ),

      c.fuerte,
      300
    );
  }

  function actualizarSeleccion() {
    const r = V.estado.porFecha.get(V.estado.fechaSeleccionada);
    if (!r) { ui.seleccion.replaceChildren(); return; }
    const e = V.ESTADOS[r.estado_dia];
    ui.seleccion.replaceChildren(
      el('span', { class: 'dv-sel-etiqueta', text: 'Día seleccionado' }),
      el('strong', { text: `${V.fmtFecha(r.fecha)} · ${e ? e.simbolo + ' ' + e.corto : 'Sin clasificación'}` }),
      el('button', { type: 'button', class: 'quiet dv-enlace', onclick: () => {
        document.dispatchEvent(
          new CustomEvent('diaraDetalleActividad')
        );
      } }, 'Ver resumen del día')
    );
  }

  function actualizarTabla(regs) {
    const filas = regs.map(r => {
      const conocido = V.conteosConocidos(r);
      return [
        V.fmtCorta(r.fecha),
        (V.ESTADOS[r.estado_dia] || {}).corto || 'Sin clasificación',
        conocido ? String(r.personas_detectadas ?? 'Sin dato') : 'Sin información',
        conocido ? `${r.maquinaria_detectada ?? 'Sin dato'}${V.esGemini(r) ? ' tipos' : ' camiones'}` : 'Sin información',
        conocido ? V.fuenteCorta(r) : '—',
        `${r.n_fotos_usables ?? 0} de ${r.n_fotos ?? 0}`
      ];
    });
    ui.tabla.replaceChildren(V.tablaDatos(
      `Actividad detectada por día, del ${V.fmtFecha(V.estado.desde)} al ${V.fmtFecha(V.estado.hasta)}`,
      ['Fecha', 'Estado del día', 'Personas (máx. en una foto)', 'Maquinaria', 'Fuente del conteo', 'Fotos útiles'],
      filas,
      '"Sin información" significa que las fotos no permiten saber qué pasó; no equivale a cero.'
    ));
  }

  function render(contenedor, { motivo }) {
    if (!ui || !contenedor.contains(ui.grafico)) { construir(contenedor); motivo = 'datos'; }
    const regs = V.registrosEnRango();
    if (motivo !== 'dia') {
      actualizarTextos(regs);
      actualizarLeyenda();
      actualizarTabla(regs);
      dibujarMaquinaria(regs);
      dibujarSemana(regs);
    }
    if (ui.grafico.closest('.dv-usabilidad-detalle')?.open) {
      dibujarGrafico(regs);
    }
    actualizarSeleccion();
    const r = V.resumenRango(regs);
    ui.grafico.setAttribute('aria-label', `Gráfico de barras de actividad diaria del ${V.fmtFecha(V.estado.desde)} al ${V.fmtFecha(V.estado.hasta)}. ${r.conActividad} días con actividad, ${r.desconocidos} días sin información. Los valores están en la tabla de datos.`);
  }

  V.registrar('actividad', CONTENEDOR, render);
})();
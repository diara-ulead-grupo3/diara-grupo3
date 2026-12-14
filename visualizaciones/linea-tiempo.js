/*
 * dIAra · Grupo 3 · Visualización 2: línea de tiempo cronológica
 * Responsable: Carmen Casco García (rama: visualizaciones)
 *
 * Tres piezas enlazadas:
 *   1. Calendario de todos los días con sus 5 estados (color + símbolo + texto).
 *   2. Hitos de la evidencia: problemas de la cámara y cambios de fuente, en orden.
 *   3. Detalle del día elegido, con fotos, conteos, fuente y limitaciones.
 * Navegación con teclado: flechas (día / semana), Inicio y Fin.
 */
'use strict';

(function () {
  const V = window.DiaraViz;
  if (!V) { console.error('[linea-tiempo] Falta visualizaciones/comun.js'); return; }
  const { el } = V;
  const CONTENEDOR = 'linea-tiempo';
  const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  let ui = null;
  let origenDialogo = null;
  let navegando = false;

  function abrirDetalle() {
    if (!ui || !ui.dialogo || ui.dialogo.open) return;

    const pagina = document.getElementById('actividad');
    if (pagina.hidden) return;

    origenDialogo = document.activeElement;
    navegando = false;
    ui.dialogo.showModal();
    ui.cerrar.focus();
  }

  document.addEventListener(
    'diaraDetalleActividad', abrirDetalle
  );

  document.addEventListener('diaraVistaActiva', e => {
    if (e.detail !== 'actividad' && ui?.dialogo?.open) {
      navegando = true;
      ui.dialogo.close();
    }
  });

  const botones = new Map(); // fecha -> botón del calendario

  function construir(contenedor) {
    contenedor.replaceChildren();
    contenedor.classList.add('dv-modulo');
    ui = {
      conteo: el('div', { class: 'dv-leyenda dv-leyenda-estados' }),
      calendario: el('div', { class: 'dv-calendario', role: 'grid', 'aria-label': 'Calendario de días registrados. Use las flechas para moverse entre días.' }),
      hitos: el('ol', { class: 'dv-hitos' }),
      detalle: el('section', { id: 'dv-detalle-dia', class: 'dv-detalle', tabindex: '-1', 'aria-live': 'polite', 'aria-label': 'Detalle del día seleccionado' }),
      tabla: el('div')
    };

    ui.cerrar = el('button', {
      type: 'button',
      class: 'quiet',
      text: 'Cerrar'
    });

    ui.dialogo = el('dialog', {
      id: 'dv-dialogo-dia',
      'aria-labelledby': 'dv-dialogo-titulo'
    },
      el('div', { class: 'dv-dialogo-cabecera' },
        el('h2', {
          id: 'dv-dialogo-titulo',
          text: 'Resumen del d\u00eda'
        }),
        ui.cerrar
      ),
      ui.detalle
    );

    ui.cerrar.onclick = () => ui.dialogo.close();

    ui.dialogo.addEventListener('click', e => {
      const enlace = e.target.closest('a[href^="#"]');

      if (enlace) {
        navegando = true;
        ui.dialogo.close();
      }
    });

    ui.dialogo.addEventListener('close', () => {
      if (!navegando) {
        const destino = origenDialogo?.isConnected
          ? origenDialogo
          : botones.get(V.estado.fechaSeleccionada);

        destino?.focus({ preventScroll: true });
      }

      origenDialogo = null;
    });

    ui.abrirDia = el('button', {
      type: 'button',
      class: 'quiet dv-abrir-dia',
      text: 'Consultar el d\u00eda seleccionado',
      onclick: abrirDetalle
    });

    contenedor.append(
      el('header', { class: 'dv-encabezado' },
        el('p', { class: 'eyebrow', text: 'Visualización 2 · Línea de tiempo' }),
        el('h2', { text: 'Todos los días de la obra, en orden' }),
        el('p', { class: 'dv-subtitulo', text: 'Cada cuadro es un día. El color, el símbolo y el texto indican qué se pudo observar. Un día sin evidencia no significa que la obra estuviera detenida.' })
      ),
      ui.conteo,
      el('p', {
        class: 'dv-nota',
        text: 'Los d\u00edas con el s\u00edmbolo \u00d7 no tienen fotos. Los d\u00edas con ? tienen evidencia insuficiente para determinar si hubo trabajo.'
      }),
      el('div', { class: 'dv-linea-grid' },
        el('div', { class: 'dv-linea-calendario' }, ui.calendario),
        el('aside', { class: 'dv-linea-hitos', 'aria-label': 'Hitos de la evidencia' },
          el('h3', { text: 'Hitos de la evidencia' }),
          el('p', { class: 'dv-nota', text: 'Qué pasó con la cámara y con las fuentes de análisis. Explica por qué hay periodos sin información.' }),
          ui.hitos
        )
      ),
      ui.abrirDia,
      ui.dialogo,
      ui.tabla
    );
  }

  /* ---------- Resumen de estados del periodo ---------- */
  function actualizarConteo(regs) {
    const r = V.resumenRango(regs);
    ui.conteo.replaceChildren(
      el('span', { class: 'dv-ley-titulo', text: `${V.plural(r.total, 'día', 'días')} en el periodo:` }),
      ...V.ORDEN_ESTADOS.map(k => el('span', { class: 'dv-ley-item' },
        el('span', { class: `dv-muestra dv-m-${k}`, 'aria-hidden': 'true' }),
        `${V.ESTADOS[k].simbolo} ${V.ESTADOS[k].corto}: `, el('strong', { text: V.fmtNum(r.conteo[k]) })
      ))
    );
  }

  /* ---------- Calendario por meses ---------- */
  function construirCalendario() {
    botones.clear();
    ui.calendario.replaceChildren();
    const { min, max } = V.estado;
    let d = V.aFecha(min); d.setDate(1);
    while (V.aIso(d) <= max) {
      const y = d.getFullYear(), m = d.getMonth();
      const inicioMes = V.aIso(d);
      const finMes = V.aIso(new Date(y, m + 1, 0, 12));
      const regsMes = V.estado.registros.filter(r => r.fecha >= inicioMes && r.fecha <= finMes);
      const rm = V.resumenRango(regsMes);
      const celdas = el('div', { class: 'dv-mes-dias', role: 'rowgroup' });
      DIAS_SEMANA.forEach(t => celdas.append(el('span', { class: 'dv-mes-sem', 'aria-hidden': 'true', text: t.charAt(0) })));
      const desfase = (new Date(y, m, 1).getDay() + 6) % 7;
      for (let i = 0; i < desfase; i++) celdas.append(el('span', { 'aria-hidden': 'true' }));
      const total = new Date(y, m + 1, 0).getDate();
      for (let dia = 1; dia <= total; dia++) {
        const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
        const r = V.estado.porFecha.get(iso);
        if (!r) { celdas.append(el('span', { class: 'dv-dia dv-dia-vacio', 'aria-hidden': 'true', text: String(dia) })); continue; }
        const e = V.ESTADOS[r.estado_dia] || { simbolo: '–', corto: 'Sin clasificación' };
        const b = el('button', {
          type: 'button', role: 'gridcell', class: `dv-dia dv-e-${r.estado_dia}`, tabindex: '-1', 'data-fecha': iso,
          'aria-label': `${V.fmtFecha(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}: ${e.corto}`,
          title: `${V.fmtFecha(iso)} · ${e.corto}`,
          onclick: () => {
            V.seleccionarDia(iso, 'calendario');
            abrirDetalle();
          },
          onkeydown: teclado
        }, el('span', { class: 'dv-dia-num', text: String(dia) }), el('span', { class: 'dv-dia-sim', 'aria-hidden': 'true', text: e.simbolo }));
        botones.set(iso, b);
        celdas.append(b);
      }
      const alertasMes = V.estado.alertas.filter(a => a.desde <= finMes && a.hasta >= inicioMes && a.dias >= 2);
      ui.calendario.append(el('section', { class: 'dv-mes', 'data-inicio': inicioMes, 'data-fin': finMes, 'aria-label': V.fmtMes(inicioMes) },
        el('h3', { class: 'dv-mes-titulo' }, V.fmtMes(inicioMes),
          el('span', { class: 'dv-mes-resumen', text: `${rm.conActividad} con actividad · ${rm.desconocidos} sin info.` })),
        celdas,
        alertasMes.length ? el('ul', { class: 'dv-mes-alertas' }, alertasMes.map(a => el('li', { text: `⚠ ${tituloAlerta(a)} (${V.fmtCorta(a.desde)} – ${V.fmtCorta(a.hasta)})` }))) : null
      ));
      d = new Date(y, m + 1, 1, 12);
    }
  }

  function tituloAlerta(a) {
    return String(a.titulo || 'Problema de la cámara').replace(/ durante \d+ días/i, '');
  }

  function actualizarCalendario() {
    const { desde, hasta, fechaSeleccionada } = V.estado;
    for (const [iso, b] of botones) {
      const fuera = iso < desde || iso > hasta;
      b.classList.toggle('dv-fuera', fuera);
      const sel = iso === fechaSeleccionada;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
    }
    if (!botones.has(fechaSeleccionada)) {
      const primero = [...botones.keys()].find(f => f >= desde);
      if (primero) botones.get(primero).tabIndex = 0;
    }
    ui.calendario.querySelectorAll('.dv-mes').forEach(mes => {
      mes.hidden = mes.dataset.fin < desde || mes.dataset.inicio > hasta;
    });
  }

  function teclado(ev) {
    const actual = ev.currentTarget.dataset.fecha;
    const saltos = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
    let destino = null;
    if (saltos[ev.key] !== undefined) destino = V.sumarDias(actual, saltos[ev.key]);
    else if (ev.key === 'Home') destino = V.estado.desde;
    else if (ev.key === 'End') destino = V.estado.hasta;
    else return;
    ev.preventDefault();
    if (!V.estado.porFecha.has(destino)) return;
    V.seleccionarDia(destino, 'teclado');
    const b = botones.get(destino);
    if (b) b.focus();
  }

  /* ---------- Hitos de la evidencia ---------- */
  function calcularHitos() {
    const regs = V.estado.registros;
    const hitos = [];
    if (!regs.length) return hitos;
    hitos.push({ desde: regs[0].fecha, tipo: 'inicio', titulo: 'Primer registro de la cámara', texto: 'Inicia la serie de fotos de la cámara dIAra en la obra.' });
    V.estado.alertas.forEach(a => hitos.push({
      desde: a.desde, hasta: a.hasta, tipo: 'alerta', nivel: a.nivel,
      titulo: tituloAlerta(a),
      texto: `${V.plural(a.dias, 'día', 'días')}. ${a.detalle || ''}`.trim()
    }));
    const primero = patron => regs.find(r => patron.test(r.fuente_personas || ''));
    const cgr = primero(/CGR/i), g3 = primero(/Grupo 3/i);
    if (cgr) hitos.push({ desde: cgr.fecha, tipo: 'fuente', titulo: 'Empieza el análisis con Gemini de la CGR', texto: 'Desde aquí los conteos de personas y maquinaria son más completos (muestra de 5 fotos por día hábil).' });
    if (g3) hitos.push({ desde: g3.fecha, tipo: 'fuente', titulo: 'El Grupo 3 continúa el análisis con Gemini', texto: 'Muestra de 5 fotos útiles por día, con el mismo tipo de preguntas que usaba la CGR.' });
    // Racha más larga de días seguidos con actividad observada.
    let mejor = null, inicio = null;
    regs.forEach((r, i) => {
      const activo = r.estado_dia === 'con_actividad' || r.estado_dia === 'con_actividad_baja_calidad';
      if (activo && inicio === null) inicio = i;
      if ((!activo || i === regs.length - 1) && inicio !== null) {
        const fin = activo ? i : i - 1;
        if (!mejor || fin - inicio > mejor.fin - mejor.inicio) mejor = { inicio, fin };
        inicio = null;
      }
    });
    if (mejor && mejor.fin > mejor.inicio) {
      hitos.push({ desde: regs[mejor.inicio].fecha, hasta: regs[mejor.fin].fecha, tipo: 'racha', titulo: `Racha más larga con actividad: ${mejor.fin - mejor.inicio + 1} días seguidos`, texto: 'Días consecutivos en los que se vio gente trabajando. Indica presencia de trabajo, no avance.' });
    }
    const ultimo = regs[regs.length - 1].fecha;
    hitos.push({ desde: ultimo, tipo: 'fin', titulo: 'Último registro disponible', texto: `Los datos se actualizan automáticamente. Generado: ${V.fmtFecha((V.estado.datos.generado || '').slice(0, 10))}.` });
    return hitos.sort((a, b) => a.desde.localeCompare(b.desde) || (a.tipo === 'inicio' ? -1 : 1));
  }

  function actualizarHitos() {
    const { desde, hasta } = V.estado;
    const visibles = calcularHitos().filter(h => (h.hasta || h.desde) >= desde && h.desde <= hasta);
    if (!visibles.length) {
      ui.hitos.replaceChildren(el('li', { class: 'dv-hito dv-hito-vacio', text: 'No hay hitos registrados en este periodo.' }));
      return;
    }
    const iconos = { inicio: '▶', fin: '■', alerta: '⚠', fuente: '◆', racha: '●' };
    ui.hitos.replaceChildren(...visibles.map(h => el('li', { class: `dv-hito dv-hito-${h.tipo}${h.nivel ? ' dv-nivel-' + h.nivel : ''}` },
      el('span', { class: 'dv-hito-icono', 'aria-hidden': 'true', text: iconos[h.tipo] || '•' }),
      el('div', null,
        el('button', { type: 'button', class: 'dv-hito-fecha', onclick: () => {
          if (h.hasta) V.fijarRango(h.desde, h.hasta);
          V.seleccionarDia(h.desde, 'hito');
        } }, h.hasta && h.hasta !== h.desde ? `${V.fmtCorta(h.desde)} – ${V.fmtCorta(h.hasta)}` : V.fmtCorta(h.desde)),
        el('strong', { text: h.titulo }),
        el('p', { text: h.texto })
      )
    )));
  }

  /* ---------- Detalle del día ---------- */
  function valor(etiqueta, dato, nota) {
    return el('div', { class: 'dv-valor' }, el('span', { text: etiqueta }), el('strong', { text: dato }), nota ? el('small', { text: nota }) : null);
  }

  function actualizarDetalle() {
    const fecha = V.estado.fechaSeleccionada;
    const r = V.estado.porFecha.get(fecha);
    if (!r) { ui.detalle.replaceChildren(el('p', { text: 'Elija un día en el calendario o en el gráfico para ver su detalle.' })); return; }
    const e = V.ESTADOS[r.estado_dia] || {
      simbolo: '\u2013',
      largo: 'Sin clasificaci\u00f3n',
      explicacion: ''
    };

    const tieneFotos =
      Number(r.n_fotos) > 0 ||
      (r.fotografias || []).length > 0;

    ui.abrirDia.textContent =
      'Consultar el ' + V.fmtFecha(fecha);
    const conocido = V.conteosConocidos(r);
    const idx = V.estado.registros.indexOf(r);
    const anterior = V.estado.registros[idx - 1], siguiente = V.estado.registros[idx + 1];
    const alertas = V.estado.alertas.filter(a => a.desde <= fecha && a.hasta >= fecha);

    const valores = el('div', { class: 'dv-valores' },
      valor('Fotos tomadas', V.fmtNum(r.n_fotos ?? 0)),
      valor('Fotos útiles para analizar', V.fmtNum(r.n_fotos_usables ?? 0), r.n_fotos ? `${Math.round(((r.n_fotos_usables || 0) / r.n_fotos) * 100)} % del total` : null),
      valor('Personas (máx. en una foto)', conocido ? String(r.personas_detectadas ?? 'Sin dato') : 'Sin información', conocido ? V.fuenteCorta(r) : 'Las fotos no lo permiten'),
      valor(V.esGemini(r) ? 'Tipos de maquinaria' : 'Camiones detectados', conocido ? String(r.maquinaria_detectada ?? 'Sin dato') : 'Sin información'),
      valor('Lluvia en las fotos', r.lluvia_observada === true ? 'Sí' : r.lluvia_observada === false ? 'No' : 'No determinable'),
      valor('Casco / chaleco', `${r.casco || 'No determinable'} / ${r.chaleco || 'No determinable'}`, 'Ver panel de seguridad')
    );

    const maquinas = [...new Set((r.maquinaria_lista || []).map(V.normalizarMaquina))];
    const fotos = (r.fotografias || []).filter(f => /^https:\/\//.test(f.url || '')).slice(0, 4);

    ui.detalle.replaceChildren(...[
      el('div', { class: 'dv-detalle-cabeza' },
        el('div', null,
          el('p', { class: 'eyebrow', text: 'Detalle del día' }),
          el('h3', { text: V.fmtFecha(fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase()) }),
          el('p', { class: `dv-etiqueta-estado dv-e-${r.estado_dia}` }, el('span', { 'aria-hidden': 'true', text: e.simbolo }), ` ${e.largo}`)
        ),
        el('div', { class: 'dv-detalle-nav' },
          el('button', { type: 'button', class: 'quiet', disabled: !anterior, 'aria-label': 'Día anterior', onclick: () => anterior && V.seleccionarDia(anterior.fecha, 'detalle') }, '← Anterior'),
          el('button', { type: 'button', class: 'quiet', disabled: !siguiente, 'aria-label': 'Día siguiente', onclick: () => siguiente && V.seleccionarDia(siguiente.fecha, 'detalle') }, 'Siguiente →')
        )
      ),
      el('p', { class: 'dv-explicacion', text: e.explicacion }),
      el('p', { class: 'dv-resumen', text: r.resumen_dia || 'No hay resumen para este día.' }),
      valores,
      maquinas.length ? el('div', { class: 'dv-maquinas' }, el('span', { class: 'dv-ley-titulo', text: 'Maquinaria vista:' }), maquinas.map(m => el('span', { class: 'dv-chip-dato', text: m }))) : null,
      alertas.length ? el('ul', { class: 'dv-alertas-dia' }, alertas.map(a => el('li', null, el('strong', { text: `⚠ ${tituloAlerta(a)}: ` }), a.detalle || ''))) : null,
      fotos.length ? el('div', { class: 'dv-fotos' },
        fotos.map(f => el('figure', null,
          el('img', { referrerpolicy: 'no-referrer', src: f.url, loading: 'lazy', class: f.invertida ? 'dv-invertida' : null, alt: `Foto de la cámara de la obra, ${V.fmtFecha(fecha)} a las ${String(f.hora).slice(0, 5)}`, onerror: ev => {
              ev.target.replaceWith(el('p', {
                class: 'dv-nota',
                text: 'No se pudo cargar esta fotograf\u00eda.'
              }));
            } }),
          el('figcaption', { text: `${String(f.hora).slice(0, 5)}${f.usable ? '' : ' · no útil'}${f.invertida ? ' · girada 180°' : ''}` })
        ))
      ) : null,
      fotos.length ? el('p', { class: 'dv-nota', text: 'Muestra de hasta 4 fotos del día. Fuente: carpeta pública de la CGR. Las personas no se identifican: se usan solo para contar presencia.' }) : null,
      r.resumen_gemini_cgr ? el('details', { class: 'dv-detalles' },
        el('summary', { text: 'Resumen del día escrito por la IA de la CGR (obrapublica.info)' }),
        ...String(r.resumen_gemini_cgr).split(/\n+/).filter(Boolean).map(t => el('p', { text: t })),
        el('p', { class: 'dv-nota', text: 'Texto generado por IA. Puede contener errores y no reemplaza una inspección.' })
      ) : null,
      el('div', { class: 'dv-acciones' },
        tieneFotos
          ? el('a', {
              class: 'dv-boton',
              href: '#galeria',
              onclick: () => V.sincronizarPlataforma(fecha)
            }, 'Ver fotograf\u00edas de este d\u00eda')
          : el('p', {
              class: 'dv-nota',
              text: 'No hay fotograf\u00edas disponibles para consultar.'
            }),
        el('a', { class: 'dv-boton dv-boton-sec', href: '#inicio', onclick: () => V.sincronizarPlataforma(fecha) }, 'Ver en la ficha de la obra')
      ),
      el('p', { class: 'dv-nota', text: 'Actividad observada ≠ avance contractual. La cámara solo registra de 6 a. m. a 5 p. m. y una parte del terreno.' })
    ].filter(Boolean));
  }


  function actualizarTabla(regs) {
    ui.tabla.replaceChildren(V.tablaDatos(
      `Estado de cada día, del ${V.fmtFecha(V.estado.desde)} al ${V.fmtFecha(V.estado.hasta)}`,
      ['Fecha', 'Estado', 'Fotos útiles', 'Resumen'],
      regs.map(r => [V.fmtCorta(r.fecha), (V.ESTADOS[r.estado_dia] || {}).largo || 'Sin clasificación', `${r.n_fotos_usables ?? 0} de ${r.n_fotos ?? 0}`, r.resumen_dia || '—'])
    ));
  }

  function render(contenedor, { motivo, origen }) {
    const nuevo = !ui || !contenedor.contains(ui.calendario);
    if (nuevo) construir(contenedor);
    const regs = V.registrosEnRango();
    if (nuevo || motivo === 'datos' || motivo === 'alertas' || motivo === 'tema' || motivo === 'tamano') construirCalendario();
    if (motivo !== 'dia' || nuevo) {
      actualizarConteo(regs);
      actualizarHitos();
      actualizarTabla(regs);
    }
    actualizarCalendario();
    actualizarDetalle();

  }

  V.registrar('linea-tiempo', CONTENEDOR, render);
})();
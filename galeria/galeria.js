'use strict';

(() => {
  const M = window.DiaraGaleriaModelo;
  const byId = id => document.getElementById(id);
  const fechaTexto = fecha => new Intl.DateTimeFormat('es-CR', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(`${fecha}T12:00:00Z`));
  const momento = foto => `${fechaTexto(foto.fecha)} · ${foto.hora} (hora de la cámara)`;
  const crear = (tag, texto, clase) => {
    const el = document.createElement(tag);
    if (texto) el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  };
  let fotos = [], filtradas = [], numeroPagina = 0, cargado = false, cargando = false;
  let fechaPendiente = '', indiceAmpliado = 0, botonOrigen;

  function imagen(foto, grande = false) {
    const marco = crear('div', '', 'evidencia-imagen');
    const img = document.createElement('img');
    img.alt = `Escuela de Limoncito · ${momento(foto)}. ${M.calidadTexto(foto)}.`;
    img.loading = grande ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if (foto.invertida) img.className = 'evidencia-invertida';
    const error = crear('p', 'No se pudo cargar la imagen de Drive. Puede abrir la fuente o volver a intentarlo.', 'evidencia-error');
    error.hidden = true;
    const reintentar = crear('button', 'Volver a cargar imagen', 'quiet');
    reintentar.type = 'button';
    reintentar.hidden = true;
    const url = grande ? foto.url_grande || foto.url : foto.url;
    function cargar() {
      error.hidden = true;
      reintentar.hidden = true;
      img.hidden = false;
      if (url) img.src = url;
      else fallo();
    }
    function fallo() { img.hidden = true; error.hidden = false; reintentar.hidden = false; }
    img.addEventListener('error', fallo);
    reintentar.addEventListener('click', cargar);
    marco.append(img, error, reintentar);
    cargar();
    return marco;
  }

  function pieFoto(foto) {
    const pie = crear('figcaption');
    pie.append(crear('strong', momento(foto)), crear('p', M.etiquetaCalidad(foto), 'evidencia-calidad'));
    if (foto.invertida) pie.append(crear('p', 'Orientación corregida: giro de 180°.', 'muted'));
    const url = foto.url_grande || foto.url;
    if (url) {
      const fuente = crear('a', 'Abrir imagen en Drive ↗');
      fuente.href = url;
      fuente.target = '_blank';
      fuente.rel = 'noopener noreferrer';
      pie.append(fuente);
    }
    return pie;
  }

  function mostrarGaleria() {
    const fecha = byId('evidencia-fecha').value;
    filtradas = M.filtrar(fotos, fecha, byId('evidencia-calidad').value);
    const paginas = Math.max(1, Math.ceil(filtradas.length / 12));
    numeroPagina = Math.min(numeroPagina, paginas - 1);
    const grid = byId('evidencia-grid');
    grid.replaceChildren();
    byId('evidencia-resultado').textContent = M.fechaValida(fecha) ?
      `${fechaTexto(fecha)}: ${filtradas.length} fotografías con el filtro seleccionado.` : 'Seleccione una fecha válida.';
    if (!filtradas.length) grid.append(crear('p', 'No hay fotografías para esta fecha y filtro. Esto no demuestra que no hubiera actividad.'));
    M.pagina(filtradas, numeroPagina).forEach((foto, i) => {
      const figura = crear('figure', '', 'evidencia-tarjeta');
      const boton = crear('button', 'Ampliar fotografía', 'quiet evidencia-ampliar');
      boton.type = 'button';
      boton.setAttribute('aria-label', `Ampliar fotografía del ${momento(foto)}`);
      boton.onclick = () => {
        indiceAmpliado = numeroPagina * 12 + i;
        botonOrigen = boton;
        mostrarAmpliada();
        byId('evidencia-dialogo').showModal();
      };
      figura.append(imagen(foto), pieFoto(foto), boton);
      grid.append(figura);
    });
    byId('evidencia-pagina').textContent = `Página ${numeroPagina + 1} de ${paginas}`;
    byId('evidencia-anterior').disabled = numeroPagina === 0;
    byId('evidencia-siguiente').disabled = numeroPagina >= paginas - 1;
  }

  function mostrarAmpliada() {
    const foto = filtradas[indiceAmpliado];
    const figura = crear('figure');
    figura.append(imagen(foto, true), pieFoto(foto));
    byId('evidencia-ampliada').replaceChildren(figura);
    byId('evidencia-posicion').textContent = `Fotografía ${indiceAmpliado + 1} de ${filtradas.length}`;
    byId('evidencia-foto-anterior').disabled = indiceAmpliado === 0;
    byId('evidencia-foto-siguiente').disabled = indiceAmpliado === filtradas.length - 1;
  }

  // El comparador ofrece solo días con fotos, agrupados por mes (antes era un calendario
  // que permitía elegir días vacíos; hallazgo 1 de la prueba del 9-dic).
  function llenarFechas(select) {
    select.replaceChildren();
    let grupo = null, mesActual = '';
    for (const { fecha, cantidad } of M.fechasConFotos(fotos)) {
      const mes = fecha.slice(0, 7);
      if (mes !== mesActual) {
        mesActual = mes;
        grupo = document.createElement('optgroup');
        const nombre = new Date(`${mes}-15T12:00:00Z`).toLocaleDateString('es-CR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
        grupo.label = nombre.charAt(0).toUpperCase() + nombre.slice(1);
        select.append(grupo);
      }
      const dia = new Date(`${fecha}T12:00:00Z`).toLocaleDateString('es-CR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
      const opcion = crear('option', `${dia} · ${cantidad} ${cantidad === 1 ? 'foto' : 'fotos'}`);
      opcion.value = fecha;
      grupo.append(opcion);
    }
  }

  function opcionesHora(lado) {
    const select = byId(`comparar-${lado}-foto`);
    const delDia = M.filtrar(fotos, byId(`comparar-${lado}-fecha`).value);
    select.replaceChildren();
    delDia.forEach((f, i) => {
      const opcion = crear('option', `${f.hora.slice(0, 5)} · ${M.etiquetaCalidad(f)}`);
      opcion.value = String(i);
      select.append(opcion);
    });
    select.disabled = !delDia.length;
    // Al cambiar de día se propone la primera foto nítida, no la primera del día (que suele ser oscura).
    if (delDia.length) select.value = String(Math.max(0, delDia.findIndex(f => f.usable)));
    return delDia;
  }

  function mostrarComparacion() {
    const panel = byId('evidencia-comparacion');
    panel.replaceChildren();
    const elegidas = ['antes', 'despues'].map(lado => {
      const delDia = M.filtrar(fotos, byId(`comparar-${lado}-fecha`).value);
      return delDia[Number(byId(`comparar-${lado}-foto`).value)];
    });
    const mensaje = byId('comparar-estado');
    if (!elegidas.every(Boolean)) { mensaje.textContent = 'Seleccione dos fechas que tengan fotografías disponibles.'; return; }
    if (!M.anterior(...elegidas)) {
      mensaje.textContent = 'El momento «Antes» debe ser anterior al momento «Después». Puede comparar dos horas del mismo día.';
      return;
    }
    mensaje.textContent = 'Fotos lado a lado. Los cambios que se ven no permiten calcular cuánto ha avanzado la obra.';
    elegidas.forEach((foto, i) => {
      const figura = crear('figure', '', 'evidencia-tarjeta');
      figura.append(crear('h3', i ? 'Después' : 'Antes'), imagen(foto, true), pieFoto(foto));
      panel.append(figura);
    });
  }

  function controles() {
    byId('evidencia-fecha').addEventListener('change', () => { numeroPagina = 0; mostrarGaleria(); });
    byId('evidencia-calidad').addEventListener('change', () => { numeroPagina = 0; mostrarGaleria(); });
    for (const [id, paso] of [['evidencia-anterior', -1], ['evidencia-siguiente', 1]]) {
      byId(id).onclick = () => { numeroPagina += paso; mostrarGaleria(); };
    }
    byId('evidencia-cerrar').onclick = () => byId('evidencia-dialogo').close();
    byId('evidencia-dialogo').addEventListener('close', () => botonOrigen?.focus());
    for (const [id, paso] of [['evidencia-foto-anterior', -1], ['evidencia-foto-siguiente', 1]]) {
      byId(id).onclick = () => { indiceAmpliado += paso; mostrarAmpliada(); };
    }
    byId('evidencia-dialogo').addEventListener('keydown', e => {
      const paso = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (paso && indiceAmpliado + paso >= 0 && indiceAmpliado + paso < filtradas.length) {
        e.preventDefault(); indiceAmpliado += paso; mostrarAmpliada();
      }
    });
    for (const lado of ['antes', 'despues']) {
      byId(`comparar-${lado}-fecha`).onchange = () => { opcionesHora(lado); mostrarComparacion(); };
      byId(`comparar-${lado}-foto`).onchange = mostrarComparacion;
    }
    byId('evidencia-reintentar').onclick = cargar;
  }

  async function cargar() {
    if (cargando || cargado) return;
    cargando = true;
    byId('evidencia-carga').textContent = 'Cargando catálogo de fotografías reales…';
    byId('evidencia-reintentar').hidden = true;
    try {
      const respuesta = await fetch(new URL('../data/fotos_limoncito.json', document.baseURI), { cache: 'no-cache' });
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
      fotos = M.leerFotos(await respuesta.json());
      cargado = true;
      byId('evidencia-carga').textContent = `${fotos.length.toLocaleString('es-CR')} fotografías del catálogo real de Limoncito. Fuente: cámara dIAra / CGR, vía Google Drive. No es una transmisión en vivo.`;
      byId('evidencia-controles').disabled = !fotos.length;
      byId('comparar-controles').disabled = !fotos.length;
      if (!fotos.length) { byId('evidencia-resultado').textContent = 'El catálogo no contiene fotografías disponibles.'; return; }
      const primera = fotos[0].fecha, ultima = fotos.at(-1).fecha;
      byId('evidencia-fecha').value = M.fechaValida(fechaPendiente) ? fechaPendiente : ultima;
      byId('evidencia-fecha').min = primera; byId('evidencia-fecha').max = ultima;
      for (const lado of ['antes', 'despues']) llenarFechas(byId(`comparar-${lado}-fecha`));
      byId('comparar-antes-fecha').value = primera;
      byId('comparar-despues-fecha').value = ultima;
      mostrarGaleria();
      opcionesHora('antes'); opcionesHora('despues'); mostrarComparacion();
    } catch (error) {
      console.error('Galería:', error);
      byId('evidencia-carga').textContent = 'No fue posible cargar el catálogo de fotografías. Vuelva a intentarlo.';
      byId('evidencia-reintentar').hidden = false;
    } finally { cargando = false; }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!byId('galeria-fotos') || !M) return;
    byId('galeria-fotos').innerHTML = `
      <h2>Explore las fotografías por fecha</h2>
      <p id="evidencia-carga" role="status">El catálogo se cargará al abrir Fotografías.</p>
      <button id="evidencia-reintentar" class="quiet" type="button" hidden>Reintentar carga del catálogo</button>
      <fieldset id="evidencia-controles" class="evidencia-controles" disabled>
        <legend>Buscar fotografías</legend>
        <label>Fecha de captura <input id="evidencia-fecha" type="date"></label>
        <label>Calidad de la imagen <select id="evidencia-calidad">
          <option value="todas">Todas las fotografías</option><option value="aptas">Calidad apta</option>
          <option value="limitadas">Calidad limitada</option></select></label>
      </fieldset>
      <p>Las fotos pueden corresponder a distintas horas del mismo día. La hora es la indicada por la cámara; el catálogo no informa su zona horaria. La calidad es una evaluación automática, no una certificación de seguridad.</p>
      <p id="evidencia-resultado" role="status"></p>
      <p class="evidencia-leyenda">Debajo de cada foto verá la fecha y la hora, si la foto se ve bien (✓) o tiene problemas (⚠) según una revisión automática, y un enlace a la foto original.</p>
      <div id="evidencia-grid" class="evidencia-grid"></div>
      <div class="evidencia-paginacion" aria-label="Páginas de fotografías">
        <button id="evidencia-anterior" class="quiet" type="button" disabled>Página anterior</button>
        <span id="evidencia-pagina" role="status"></span>
        <button id="evidencia-siguiente" class="quiet" type="button" disabled>Página siguiente</button>
      </div>
      <dialog id="evidencia-dialogo" aria-labelledby="evidencia-titulo">
        <div class="evidencia-dialogo-cabecera"><h2 id="evidencia-titulo">Fotografía ampliada</h2>
          <button id="evidencia-cerrar" class="quiet" type="button" autofocus>Cerrar ampliación</button></div>
        <div id="evidencia-ampliada"></div>
        <div class="evidencia-paginacion"><button id="evidencia-foto-anterior" class="quiet" type="button">Foto anterior</button>
          <span id="evidencia-posicion" role="status"></span><button id="evidencia-foto-siguiente" class="quiet" type="button">Foto siguiente</button></div>
      </dialog>`;
    byId('comparador-fotos').innerHTML = `
      <h2>Compare antes y después</h2><p>Elija dos días y una hora de cada uno para ver las fotos lado a lado. Solo aparecen los días que tienen fotos. Las fotos muestran cambios visibles, pero no permiten calcular cuánto ha avanzado la obra.</p>
      <fieldset id="comparar-controles" class="evidencia-controles" disabled><legend>Seleccionar dos momentos</legend>
        <div><h3>Antes</h3><label>Día de antes <select id="comparar-antes-fecha"></select></label>
          <label>Hora de antes <select id="comparar-antes-foto"></select></label></div>
        <div><h3>Después</h3><label>Día de después <select id="comparar-despues-fecha"></select></label>
          <label>Hora de después <select id="comparar-despues-foto"></select></label></div>
      </fieldset><p id="comparar-estado" role="status"></p><div id="evidencia-comparacion" class="evidencia-comparacion"></div>`;
    controles();
    document.addEventListener('diaraVistaActiva', e => { if (e.detail === 'galeria') cargar(); });
    document.addEventListener('diaraFechaSeleccionada', e => {
      fechaPendiente = e.detail?.fecha ?? '';
      if (cargado && M.fechaValida(fechaPendiente)) {
        byId('evidencia-fecha').value = fechaPendiente;
        numeroPagina = 0; mostrarGaleria();
      }
    });
    if (location.hash === '#galeria') cargar();
  });
})();

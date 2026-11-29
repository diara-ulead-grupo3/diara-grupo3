'use strict';

// Funciones compartidas por el módulo del navegador y las pruebas de contrato.
(function (root) {
  const fechaValida = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
    const d = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
  };
  const urlSegura = value => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url.href : '';
    } catch { return ''; }
  };
  const ordenar = fotos => [...fotos].sort((a, b) =>
    `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
  function leerFotos(datos) {
    if (!datos || !Array.isArray(datos.fotos)) throw new Error('Catálogo de fotografías no válido');
    return ordenar(datos.fotos.filter(f => f && fechaValida(f.fecha) && /^\d{2}:\d{2}:\d{2}$/.test(f.hora ?? ''))
      .map(f => ({ ...f, url: urlSegura(f.url), url_grande: urlSegura(f.url_grande),
        invertida: f.invertida === true, usable: f.usable === true })));
  }
  const filtrar = (fotos, fecha, calidad = 'todas') => fotos.filter(f => f.fecha === fecha &&
    (calidad === 'todas' || (calidad === 'aptas' ? f.usable : !f.usable)));
  const pagina = (fotos, numero, tamano = 12) => fotos.slice(numero * tamano, (numero + 1) * tamano);
  const anterior = (a, b) => Boolean(a && b && `${a.fecha}T${a.hora}` < `${b.fecha}T${b.hora}`);
  const calidadTexto = foto => foto.usable ? 'Calidad apta según control automático' :
    `Calidad limitada: ${foto.motivo_texto || foto.motivo || 'sin detalle disponible'}`;
  const modelo = { fechaValida, urlSegura, ordenar, leerFotos, filtrar, pagina, anterior, calidadTexto };
  if (typeof module !== 'undefined' && module.exports) module.exports = modelo;
  else root.DiaraGaleriaModelo = modelo;
})(typeof window === 'undefined' ? globalThis : window);

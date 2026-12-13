'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../galeria/modelo.js');
const catalogo = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/fotos_limoncito.json'), 'utf8'));

test('el contrato real conserva todas las fotos y sus marcas de orientación y calidad', () => {
  const fotos = M.leerFotos(catalogo);
  assert.equal(fotos.length, catalogo.fotos.length);
  assert.ok(fotos.length > 6000);
  assert.equal(fotos.filter(f => f.invertida).length, catalogo.fotos.filter(f => f.invertida).length);
  assert.ok(fotos.some(f => f.invertida && f.usable));
  assert.ok(fotos.every(f => f.url.startsWith('https://drive.google.com/thumbnail?')));
});
test('fechas inexistentes no se normalizan a otro día', () => {
  assert.equal(M.fechaValida('2026-02-30'), false);
  assert.equal(M.fechaValida('2026-02-28'), true);
  assert.equal(M.fechaValida(''), false);
});
test('seleccionar un día sin fotos devuelve vacío, nunca el día más cercano', () => {
  assert.deepEqual(M.filtrar(M.leerFotos(catalogo), '2025-09-13'), []);
});
test('los filtros de calidad reparten sin perder ni duplicar fotos', () => {
  const fotos = M.leerFotos(catalogo), fecha = '2026-02-11';
  const todas = M.filtrar(fotos, fecha);
  assert.ok(todas.length > 0);
  assert.equal(M.filtrar(fotos, fecha, 'aptas').length + M.filtrar(fotos, fecha, 'limitadas').length, todas.length);
});
test('paginación de 12 elementos conserva cada captura una vez', () => {
  const fotos = M.filtrar(M.leerFotos(catalogo), '2026-04-18');
  assert.ok(fotos.length > 12);
  const reunidas = Array.from({ length: Math.ceil(fotos.length / 12) }, (_, i) => M.pagina(fotos, i)).flat();
  assert.deepEqual(reunidas, fotos);
});
test('el comparador rechaza orden inverso e igualdad y permite horas del mismo día', () => {
  const a = { fecha: '2026-04-18', hora: '08:00:00' }, b = { ...a, hora: '09:00:00' };
  assert.equal(M.anterior(a, b), true);
  assert.equal(M.anterior(b, a), false);
  assert.equal(M.anterior(a, a), false);
  assert.equal(M.anterior(null, b), false);
});
test('datos ausentes o enlaces ejecutables no se convierten en fotos o enlaces válidos', () => {
  assert.throws(() => M.leerFotos({ registros: [] }));
  assert.equal(M.urlSegura('javascript:alert(1)'), '');
  assert.equal(M.urlSegura('http://example.com/foto.jpg'), '');
  assert.deepEqual(M.leerFotos({ fotos: [null, { fecha: '2026-02-30', hora: '08:00:00' }] }), []);
});
test('una foto no usable siempre se comunica como calidad limitada', () => {
  assert.match(M.calidadTexto({ usable: false, motivo_texto: 'muy oscura' }), /Calidad limitada: muy oscura/);
});

test('etiqueta de calidad en lenguaje ciudadano', () => {
  assert.match(M.etiquetaCalidad({ usable: true }), /Foto nítida/);
  assert.match(M.etiquetaCalidad({ usable: false, motivo_texto: 'muy oscura' }), /Foto con problemas: muy oscura/);
});

test('el comparador solo ofrece fechas con fotos, en orden y con su cantidad', () => {
  const fotos = [{ fecha: '2026-02-11' }, { fecha: '2025-09-12' }, { fecha: '2026-02-11' }];
  assert.deepEqual(M.fechasConFotos(fotos), [{ fecha: '2025-09-12', cantidad: 1 }, { fecha: '2026-02-11', cantidad: 2 }]);
});

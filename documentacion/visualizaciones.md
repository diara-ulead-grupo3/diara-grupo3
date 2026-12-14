# Módulo de visualizaciones interactivas

Responsable: Carmen Casco García
Grupo 3 · Visualización de Datos · LEAD University · 2026
Rama: `visualizaciones`

> Versión de la Fase III (nov-2026). Funciona con los datos reales de la Escuela Barrio Limoncito
> (`data/datos_limoncito.json`, 295 días, del 11-sep-2025 al 2-jul-2026) y se actualiza sola
> cuando el proceso de datos de Luis genera un JSON nuevo.

## 1. Objetivo

Convertir los datos de la cámara dIAra en gráficos que una persona sin conocimientos técnicos
pueda leer desde el celular, respondiendo tres preguntas ciudadanas:

| Pregunta | Visualización | Contenedor |
|---|---|---|
| ¿Cuándo se observó trabajo en la obra? | 1. Actividad detectada por día | `#grafico-actividad` |
| ¿Qué pasó cada día y por qué faltan datos? | 2. Línea de tiempo cronológica | `#linea-tiempo` |
| ¿Se usa equipo de protección? | 3. Panel de seguridad | `#panel-seguridad` |

Principio que guía todo el módulo: **la actividad detectada no equivale al avance contractual**, y
**un día sin información no es un día sin trabajo**.

## 2. Archivos

| Archivo | Qué hace |
|---|---|
| `visualizaciones/comun.js` | Estado compartido, filtro de fechas, paleta, utilidades y tabla accesible. Lo usan los otros tres. |
| `visualizaciones/actividad.js` | Visualización 1 + gráficos de maquinaria frecuente y de días de la semana |
| `visualizaciones/linea-tiempo.js` | Visualización 2: calendario de los 295 días, hitos de la evidencia y detalle del día |
| `visualizaciones/seguridad.js` | Visualización 3: casco, chaleco y arnés |
| `visualizaciones/visualizaciones.css` | Estilos *mobile first* con la paleta CGR |
| `frontend/index.html` | Solo se agregaron las etiquetas `<link>` y `<script>` del módulo (una línea en el `<head>`) |

`comun.js` no estaba en la lista original. Se agregó para que los tres gráficos compartan **un solo
filtro de fechas** y **un solo día seleccionado**, sin repetir código.

## 3. Conexión con los datos

Se usa el mecanismo central de `frontend/app.js`, como se acordó:

```js
document.addEventListener("datosDiaraListos", function (evento) {
  const datos = evento.detail; // mismo JSON para todo el equipo
});
```

- No se descarga el JSON de nuevo. Si el evento ya ocurrió, se lee `window.datosDiara`.
- Además se lee, de forma opcional, `data/alertas_limoncito.json` (lo genera `scripts/07_agregar.py`)
  para anotar los problemas de la cámara. Si no carga, los gráficos funcionan igual.
- Los registros se ordenan por fecha y se eliminan duplicados antes de dibujar, para no repetir el
  error de orden cronológico que encontramos en obrapublica.info durante la Fase II.
- Biblioteca: **Plotly.js 2.35.2, versión *basic*** (barras y dispersión, ~1 MB en lugar de 4,5 MB),
  desde `cdn.plot.ly`. Es importante en celulares con datos limitados.

### Campos usados y cómo se interpretan

| Campo | Significado real | Decisión |
|---|---|---|
| `estado_dia` | 5 estados calculados por `07_agregar.py` | Es la base de todo el color del módulo |
| `personas_detectadas` | **Máximo de personas en una misma foto**, no el total de trabajadores | Así se rotula en todos los gráficos |
| `maquinaria_detectada` | Con Gemini: **tipos distintos** de maquinaria. Con el modelo abierto: **camiones** | Se rotula distinto según la fuente |
| `fuente_personas` | Gemini (CGR), Gemini (Grupo 3) o modelo abierto YOLO11s | Barras oscuras (Gemini) y claras (modelo abierto) |
| `casco`, `chaleco` | Valor más frecuente entre las fotos analizadas con Gemini | Los días sin Gemini se muestran como "Sin análisis con IA" |
| `maquinaria_lista` | Nombres que escribe la IA | Se unifican variantes ("Andamio", "Andamios metalicos"…) |

### Problemas encontrados en los datos (y cómo se resolvieron)

1. **Días "No se puede saber" con conteos.** 33 de esos días traen personas mayores que 0, y
   los demás traen 0 en lugar de `null`. Dibujarlos como barras o como cero sería engañoso, así que
   en esos días **no se dibuja ningún valor** y se muestra una textura gris. Coincide con lo que hace el
   detalle del día de `app.js`.
2. **El texto de la fuente del modelo abierto menciona "Gemini"** ("cuenta menos personas que
   Gemini"). Una búsqueda simple de la palabra "Gemini" clasificaba mal 134 días. Se revisa el inicio
   del texto.
3. **El arnés no viene en el JSON.** Gemini sí lo evalúa (`uso_arnes_altura` en
   `06_gemini_muestra.py`), pero `07_agregar.py` no lo exporta. El panel lo muestra como "Sin datos
   publicados" en lugar de inventarlo. Se sugiere a Luis agregar el campo `arnes`.

## 4. Visualización 1 · Actividad detectada

**Forma.** Dos paneles con el mismo eje de tiempo (personas arriba, maquinaria abajo) y una franja
con el estado del día. Personas y maquinaria miden cosas distintas, así que **no se usa un gráfico
con dos ejes Y**, que sugeriría una correlación falsa.

**Cómo distingue los días sin datos:**

| Lo que se ve | Significado |
|---|---|
| Barra índigo oscuro | Conteo de Gemini |
| Barra índigo claro | Conteo del modelo abierto (cuenta menos personas; en maquinaria solo camiones) |
| Raya corta sobre la línea base | El día se analizó y se contó **0** |
| Columna gris con rayas `/` | **No se puede saber**: las fotos no sirven |
| Columna gris con cuadrícula `x` | **Sin fotos**: la cámara no envió nada |

**Interacción:** tooltip con fecha, estado, conteos, fuente y fotos útiles. Al hacer clic en un día se
abre su detalle en la línea de tiempo.

**Narrativa:** una frase que se recalcula con el filtro ("se observó actividad en 179 de 295 días
(61 %)…"), cuatro tarjetas de resumen, una anotación del día con más personas y una marca del día en
que la cámara quedó de cabeza. Si el periodo mezcla los dos métodos de conteo, la frase lo advierte.

**Gráficos complementarios (más datos para la ciudadanía):**
- *¿Qué maquinaria se ve con más frecuencia?* Días en que aparece cada tipo (solo días con Gemini).
  En todo el periodo los andamios aparecen en 121 de 126 días analizados.
- *¿Se trabaja también los fines de semana?* Porcentaje de días con actividad por día de la semana,
  contando solo los días con fotos útiles. En todo el periodo, sábados y domingos llegan a 91 %.

## 5. Visualización 2 · Línea de tiempo

1. **Calendario de los 295 días** (idea #2 propuesta por el equipo): un mini calendario por mes; cada
   día tiene color, **símbolo** (● ◐ ○ ? ×) y nombre accesible. Debajo de cada mes aparecen los
   problemas de la cámara de ese mes.
2. **Hitos de la evidencia**, en orden: primer registro, problemas de la cámara (por ejemplo, *fotos
   borrosas por lente empañado, 6-nov-2025 a 10-feb-2026, 97 días*), inicio del análisis con Gemini de
   la CGR y del Grupo 3, la racha más larga con actividad y el último registro. Al tocar la fecha de un
   hito se filtra ese periodo. Explica **por qué** faltan datos, no solo **que** faltan.
3. **Detalle del día**: estado con explicación, resumen en lenguaje sencillo, fotos tomadas y útiles,
   personas, maquinaria (con fuente), lluvia, casco y chaleco, maquinaria vista, alertas activas, hasta
   4 fotos (giradas si la cámara estaba de cabeza) y, cuando existe, el resumen de la IA de la CGR
   marcado como texto generado por IA. Tiene botones de anterior y siguiente y enlaces a la galería
   (módulo de Walter) y a la ficha de la obra, sincronizados con el selector de fecha de `app.js`.

**Teclado:** flechas ← → (día) y ↑ ↓ (semana), Inicio y Fin. El calendario usa *roving tabindex*:
es una sola parada de Tab, no 295.

## 6. Visualización 3 · Panel de seguridad

- **Tarjetas** de casco, chaleco y arnés: última observación, fecha y cuántos días se pudo observar.
- **Barras apiladas** por equipo: Sí / Parcial / No / No determinable / Sin análisis con IA, sobre
  *todos* los días del periodo. Así se ve cuánta evidencia hay realmente: el casco solo se pudo
  observar en 83 de 295 días.
- **Evolución mes a mes** (dos paneles: casco y chaleco).
- **Definición de cada estado**, siempre visible, y un recuadro con los **límites** de la información
  (muestra de 5 fotos, la IA puede equivocarse, la cámara no ve todo y no reemplaza una inspección).
- "No determinable" (la IA analizó pero no pudo ver) se separa de "Sin análisis con IA" (ese día no se
  analizó). Son cosas distintas y mezclarlas exageraría la falta de uso.

## 7. Filtro de fechas

Una sola fila de filtros arriba de los gráficos que controla: Todo el periodo, Últimos 3 meses, Último
mes, un mes específico o un rango con *Desde* y *Hasta*. El filtro de Actividad y el de Seguridad están
**sincronizados**. Las fechas relativas se calculan desde el **último registro** y no desde hoy, porque la
cámara dejó de enviar fotos el 2-jul-2026.

## 8. Principios del curso aplicados

| Decisión | Principio |
|---|---|
| Separar "actividad detectada" de "avance" en títulos, frases y tooltips | Cairo (2012), caps. 1–3: la forma sigue a la función y hay que declarar los límites del dato |
| Textura gris para "sin información" en lugar de cero o de un hueco vacío | Divulgación de la incertidumbre (eje de la Fase II) |
| Color + símbolo + texto en cada estado; paleta validada para daltonismo | Schloss: el color depende de la percepción y del significado; solo, es ambiguo |
| Calendario e hitos en orden cronológico | Tversky: las representaciones espaciales ordenadas apoyan la inferencia temporal |
| Fechas siempre ordenadas y deduplicadas | Rendgen: representar las relaciones de forma veraz y ordenada |
| Paneles separados en lugar de doble eje Y | Evitar correlaciones visuales falsas |
| Frase de resumen y anotaciones (máximo, cámara invertida) | Narrativa y anotación |

## 9. Color y accesibilidad

**Paleta (CGR, PR #8)**, validada con un script de separación para daltonismo (ΔE OKLab, protanopia,
deuteranopia y tritanopia):

| Uso | Claro | Alto contraste |
|---|---|---|
| Actividad, Gemini | `#384A99` índigo CGR | `#5B8DEF` |
| Evidencia limitada, modelo abierto | `#7383D9` | `#3D56B8` |
| Sin actividad visible | `#EA7305` naranja CGR | `#E8700A` |
| Seguridad: Sí / Parcial / No | `#2F6FC9` / `#EA7305` / `#9A3412` | `#5B8DEF` / `#E8700A` / `#D9467A` |
| Sin información | gris + textura | gris + textura |

Separación mínima entre colores de estado: ΔE 19,6 en modo claro y 16,3 en alto contraste (el mínimo
recomendado es 8). Todos los colores tienen un contraste de al menos 3:1 con el fondo.

- **Texto ≥ 14 px** en gráficos y controles (en la Fase II medimos 55 de 60 textos menores de 14 px en
  obrapublica.info).
- **Alto contraste y texto grande** del sitio: los gráficos se redibujan con su propia paleta oscura.
- **Tabla de datos** debajo de cada gráfico: ningún valor depende solo del tooltip.
- Cada gráfico tiene una descripción en `aria-label` que se actualiza con el filtro.
- Botones y campos de al menos 44 px de alto. Respeta `prefers-reduced-motion`.
- Los gráficos se dibujan cuando su sección se vuelve visible y se rehacen al pasar de celular a
  escritorio.

## 10. Cómo probarlo

```bash
python -m http.server 8000      # desde la raíz del repositorio
# abrir http://localhost:8000/frontend/#actividad  y  #seguridad
```

Lista de verificación usada (Chrome de escritorio 1366 px y celular 390 px, modo normal y alto
contraste): sin errores en la consola; filtros, clic en el gráfico, teclado en el calendario, hitos y
botones a la galería funcionando. Capturas en `documentacion/capturas-visualizaciones/`.

**Tareas para la prueba de usabilidad (protocolo de Walter) que dependen de este módulo:**

| Tarea | Criterio de éxito |
|---|---|
| Identificar un día sin datos en la línea de tiempo y explicar qué significa | Dice que no se sabe, no que "no se trabajó" |
| Decir en qué mes hubo menos información y por qué | Menciona el lente empañado o las fotos sobreexpuestas |
| Diferenciar actividad de avance contractual | Interpretación correcta |
| Consultar el estado del casco y explicar "Parcial" | Interpretación correcta |
| Filtrar el último mes y decir cuántos días hubo actividad | Sin asistencia |

## 11. Limitaciones y siguientes pasos

- La cámara solo cubre de 6 a. m. a 5 p. m. y una parte del terreno.
- Los conteos del modelo abierto (sep-2025 a feb-2026) no son comparables con los de Gemini.
- No hay datos contractuales (cronograma, montos), así que no se muestra ningún porcentaje de avance.
- Pendiente con Luis: exportar el arnés y usar `null` en los conteos de los días sin información.
- Validar con usuarios las mejoras de usabilidad implementadas en diciembre.

## 12. Iteración de usabilidad (14 de diciembre de 2026)

Como complemento al trabajo original de Carmen Casco García, se realizaron mejoras en el módulo de visualizaciones a partir de los hallazgos de usabilidad.

El objetivo fue facilitar la interpretación de los datos por parte de personas sin conocimientos técnicos, conservando los cálculos y las funcionalidades originales.

| Hallazgo | Mejora implementada |
|---|---|
| Controles poco claros | Selector único de periodo con instrucciones y rango personalizado opcional. |
| Gráficos complejos | Conclusiones sencillas antes de los gráficos. |
| Exceso de información | Gráficos detallados y tablas desplegables. |
| Navegación confusa | Selección de fechas sin desplazamiento inesperado. |
| Calendario e hitos juntos | Distribución en secciones independientes. |
| Dificultad para consultar fechas | Ventana emergente con el resumen diario. |
| Fechas sin fotografías | Mensajes explicativos y enlaces disponibles solamente cuando existen fotos. |
| Panel de Seguridad saturado | Gráficos detallados opcionales. |
| Problemas en celular | Ajustes de altura y distribución de los gráficos. |
| Porcentajes sin evidencia | Se muestra Sin información en lugar de 0 %. |
| Periodos sin hitos | Mensaje legible dentro de su contenedor. |

El filtro de periodo se mantiene sincronizado entre Actividad y Seguridad.

Cuando un periodo carece completamente de evidencia suficiente, la conclusión explica que no es posible determinar si hubo trabajo, sin mostrar un porcentaje que pueda generar confusión.

### Archivos modificados

- `visualizaciones/comun.js`
- `visualizaciones/actividad.js`
- `visualizaciones/linea-tiempo.js`
- `visualizaciones/seguridad.js`
- `visualizaciones/visualizaciones.css`

### Pruebas funcionales

| Prueba | Resultado |
|---|---|
| Selector de periodo | Correcto |
| Rango personalizado | Correcto |
| Actualización de indicadores | Correcto |
| Gráficos y tablas desplegables | Correcto |
| Ventanas emergentes del calendario | Correcto |
| Navegación hacia las fotografías | Correcto |
| Periodo del 11 al 12 de febrero de 2026 | Correcto |
| Periodo sin fotografías del 13 de septiembre de 2025 | Correcto |
| Diferenciación entre cero y ausencia de evidencia | Correcto |
| Distribución de los gráficos en celular | Correcto |
| Mensaje de ausencia de hitos | Correcto |

Las comprobaciones corresponden a pruebas funcionales internas realizadas durante la implementación.

Los cambios atienden los hallazgos 2 y 4 de la prueba del 9 de diciembre y complementan las mejoras de la V7.

No se modificaron los datos originales, los modelos de inteligencia artificial ni las reglas de clasificación.

Queda pendiente repetir las tareas con usuarios para evaluar el impacto de las mejoras.

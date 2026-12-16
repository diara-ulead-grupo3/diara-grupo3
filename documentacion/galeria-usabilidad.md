# Galería fotográfica y comparador de Limoncito

Responsable: Walter Bowyer · Grupo 3 · LEAD University

La sección Fotografías permite consultar capturas reales por fecha, ampliar una imagen y comparar dos momentos. Cada captura conserva su fecha, hora, origen y evaluación de calidad. El módulo responde a la dificultad para distinguir días y horas observada en la prueba inicial del proyecto.

## Alcance e integración

- `galeria/modelo.js`: lectura y orden del catálogo, filtros, paginación y validación temporal.
- `galeria/galeria.js`: galería, ampliación y comparación.
- `galeria/galeria.css`: diseño adaptable que hereda colores y tipografía de `frontend/styles.css`.
- `frontend/index.html`: incorpora únicamente los recursos del módulo. Conserva `galeria-fotos` y `comparador-fotos`.

Se trabaja en `galeria-usabilidad`, actualizada con `main`. La contribución no cambia los datos, los scripts de automatización, los gráficos, el chatbot ni la paleta global. Debe integrarse mediante Pull Request.

## Contrato de datos

El catálogo `data/fotos_limoncito.json` contiene `{ generado, fotos }`. Cada foto aporta `fecha`, `hora`, `url`, `url_grande`, `usable`, `motivo`, `motivo_texto` e `invertida`. El catálogo se carga al entrar a Fotografías, con reintento si falla. No se sustituye por fotografías simuladas.

El corte inspeccionado el 29-nov-2026 contiene 6.575 fotos en 293 días entre el 11-sep-2025 y el 2-jul-2026. De ellas, 4.109 están marcadas como usables y 2.172 como invertidas; 2.156 cumplen ambas condiciones. Son conteos del JSON de esta revisión y pueden cambiar con la automatización. El intervalo completo incluye dos días sin fotografías: 13-sep-2025 y 8-feb-2026.

Las fotos marcadas `invertida: true` se giran 180° en miniaturas, ampliación y comparador. Se conserva el encuadre completo con `object-fit: contain`. El módulo usa `url` para miniaturas y `url_grande` para ampliación y comparación. Los enlaces de origen abren la captura de Drive; esa fuente conserva su orientación original.

Las horas se presentan como horas de la cámara. No se convierte a una zona horaria porque el catálogo no la declara. El usuario ve una fecha escrita en español junto a cada captura, además del control de fecha del navegador.

## Uso

1. Abra Fotografías, elija una fecha y, si lo necesita, filtre por calidad. Se muestran hasta 12 fotos por página.
2. Use Ampliar fotografía. Foto anterior y Foto siguiente recorren las fotos de esa fecha y filtro. También funcionan las flechas del teclado; Escape cierra y devuelve el foco al botón de origen.
3. En Compare antes y después, seleccione fecha y fotografía para ambos momentos. Se pueden comparar dos horas del mismo día. El momento anterior debe preceder al posterior.

El evento `diaraFechaSeleccionada` del panel actualiza la fecha de la galería. `diaraVistaActiva` inicia la carga al entrar a esa sección. El comparador conserva sus selecciones independientes.

Si una imagen de Drive falla, se muestra un aviso y un botón para volver a cargarla; el enlace a la fuente permanece disponible. Una fecha sin fotos muestra un estado vacío explícito. Ni la ausencia ni la mala calidad permiten concluir inactividad o incumplimiento.

## Verificación técnica del 29 de noviembre de 2026

Ejecute desde la raíz del repositorio:

```powershell
node --test pruebas/galeria.test.cjs
node --check galeria/galeria.js
node --check galeria/modelo.js
git diff --check
```

Resultado: ocho pruebas automáticas aprobadas. Cubren conservación del catálogo real y de las marcas de orientación, fechas inválidas, días sin fotos, filtros de calidad, paginación, orden temporal, enlaces seguros y mensajes de calidad limitada.

Revisión manual en Chrome con servidor local:

| Comprobación | Resultado observado |
|---|---|
| Miniaturas reales de Drive del 2-jul-2026 | Carga de imágenes a 800 píxeles comprobada mediante `naturalWidth` |
| Ampliación de la foto de las 07:05:41 de ese día | Carga a 1600 píxeles y giro de 180° comprobados visualmente y en el estilo calculado |
| Diálogo y navegación | Foto siguiente avanza; Escape cierra y restituye el foco |
| Paginación del 2-jul-2026 | 23 fotos: 12 en la primera página y 11 en la segunda |
| 13-sep-2025 | Estado sin fotos, sin inferir inactividad |
| Calidad limitada del 11-sep-2025 | Siete fotografías con el filtro seleccionado |
| Comparador | Rechaza momentos iguales; permite dos horas del mismo día; carga dos imágenes de 1600 píxeles de fechas distintas |
| Pantalla de 390 × 844 | Galería y comparador pasan a una columna; sin desbordamiento horizontal del documento |
| Alto contraste | Fondo oscuro y texto blanco en el módulo; controles heredan las variables |
| Consola en el flujo revisado | Sin errores registrados |

La revisión comprueba muestras, no las 6.575 descargas. Drive puede cambiar su disponibilidad o aplicar límites. El estado de fallo y el reintento están implementados; no se forzó una interrupción de Drive durante esta revisión. Estas comprobaciones técnicas no sustituyen una sesión con personas usuarias.

## Usabilidad e informe

La evidencia inicial y su alcance están en `pruebas/hallazgos-iniciales.md`. El protocolo está en `pruebas/protocolo-usabilidad.md`. La sesión del 9-dic-2026 está documentada en `pruebas/hallazgos-prueba-2026-12-09.md` y `pruebas/registro-usabilidad.csv`; el registro contiene comentarios de una persona y conserva como no registrados los datos que no se midieron.

El informe de integración de dos páginas está en `output/pdf/informe-fase-iii.pdf`, con versión editable en `documentacion/informe-fase-iii.html`. Conserva, identificado por su corte histórico, el aporte de Luis del 29-nov: costo de la muestra de 380 fotos y validación manual de 60 fotos. Se distingue el Gemini publicado por la CGR del modelo 3.5 usado por el grupo.

`output/pdf/anexos-flujo-diara.pdf` adjunta los dos diagramas de Luis sin modificar sus cifras históricas; cada página identifica su corte del 28-nov. La tabla y cifras actuales del informe prevalecen para los resultados del 29-nov. Ambos PDFs tienen dos páginas y se revisaron visualmente tras renderizarlos.

Se regeneran con Python, `reportlab` y `pypdf` mediante `python documentacion/generar-informe.py`. El generador lee el informe HTML y los diagramas del repositorio; no requiere servicios externos. Usa Segoe UI en Windows, con alternativa Helvetica.

El informe se actualizó el 16-dic-2026 con los hallazgos del 9-dic y las mejoras integradas por el equipo. Se cierra con la evidencia existente: no se realizó una segunda prueba con usuarios. Las correcciones están implementadas y su efecto en comprensión sigue sin evaluarse.

## Verificación de integración con la versión actual del equipo

Se integró `main` en el commit `0134aff`, cuya base incluye el PR #12 de visualizaciones y la plataforma con estilo CGR. El único conflicto estaba en la cabecera HTML: se conservaron las fuentes, recursos y scripts del equipo, además de los tres recursos de la galería.

En Chrome se verificó el recorrido Actividad → línea de tiempo → 11-feb-2026 → «Ver fotografías de este día»: la galería abrió en esa fecha con las 40 capturas del catálogo. Se repitieron las comprobaciones de ampliación real de Drive a 1600 píxeles, orientación, día sin fotos, alto contraste y vista móvil de 390 × 844 sin desbordamiento horizontal. No se observaron errores de consola en ese flujo. Las ocho pruebas automáticas vuelven a pasar con el catálogo actualizado.

## Cambios por la prueba de usabilidad del 9-dic-2026

A partir de los hallazgos de `pruebas/hallazgos-prueba-2026-12-09.md` (13-dic):

- **Comparador (hallazgo 1):** el día de antes y el de después se eligen en una lista que solo contiene los 293 días con fotos, agrupados por mes y con la cantidad de fotos de cada día. Antes era un calendario del navegador que permitía elegir días vacíos. Al cambiar de día se propone la primera foto nítida, no la primera del día (que suele ser oscura). Funciones nuevas en `galeria/modelo.js`: `fechasConFotos`.
- **Tarjetas bajo las fotos (hallazgo 3):** la calidad se muestra en lenguaje ciudadano («✓ Foto nítida: se ve bien» o «⚠ Foto con problemas: borrosa…») en vez de «Calidad apta según control automático», y una leyenda sobre la cuadrícula explica qué muestra cada tarjeta. Función nueva: `etiquetaCalidad`.
- Las pruebas automáticas pasan de 8 a 10 (`pruebas/galeria.test.cjs`). Verificado en 390 × 844 y 1280 × 900 sin errores de consola.
- Estado: **implementado, pendiente de validar con usuarios** (repetir la tarea 2.4).

## Cierre documental del 16-dic-2026

- Informe de Fase III actualizado, de dos páginas: método y limitaciones de la sesión del 9-dic, siete hallazgos y respuesta implementada, con distinción entre verificación técnica y evaluación con usuarios.
- Registro CSV reconciliado con el estado documentado el 14-dic: se actualizó únicamente `estado_verificacion` de cuatro filas; se conservaron los comentarios y los campos no registrados.
- Diez pruebas automáticas de galería aprobadas con la base `1924a47`. No se repitió la revisión manual histórica como si fuera una sesión nueva.
- Guion adaptable para las dos intervenciones de Walter: `documentacion/guion-walter-fase-iv.md`.
- Para regenerar solo el informe y conservar los anexos históricos: `python documentacion/generar-informe.py --solo-informe`.

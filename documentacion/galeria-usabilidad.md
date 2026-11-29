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

La evidencia inicial y su alcance están en `pruebas/hallazgos-iniciales.md`. El protocolo para la siguiente sesión está en `pruebas/protocolo-usabilidad.md` y la hoja de registro vacía en `pruebas/registro-usabilidad.csv`.

`documentacion/informe-fase-iii.html` contiene una versión preliminar de dos páginas para revisión del equipo. Debe completarse con las pruebas de la versión integrada y la confirmación de los módulos de cada integrante antes de presentarla como informe final. No se incorporan resultados de pruebas futuras.

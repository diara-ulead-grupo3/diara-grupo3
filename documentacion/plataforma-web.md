# Desarrollo de la plataforma web

## dIAra | La obra, día a día

Responsable: Reychell Segura Fernández  
Grupo 3 - Visualización de Datos  
LEAD University - 2026

## 1. Objetivo

Desarrollar una plataforma web interactiva, accesible y fácil de utilizar que permita a la ciudadanía consultar y comprender la información disponible sobre las obras públicas monitoreadas por dIAra.

La plataforma busca presentar los datos de una manera más sencilla, permitiendo explorar la actividad observada, consultar evidencia fotográfica y conocer las limitaciones de la información disponible.

## 2. Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- JSON
- Git y GitHub
- GitHub Pages
- Python HTTP Server para pruebas locales

## 3. Evolución del diseño

### Versión 1

Se desarrolló la estructura inicial de la plataforma, incluyendo la navegación, las secciones principales y la carga centralizada de datos.

### Versión 2

Se incorporó una identidad visual propia denominada "Obras a la vista", navegación tipo aplicación, tarjetas interactivas, indicadores dinámicos y diseño responsive.

### Versión 3

Se mejoró la distribución de los elementos visuales y se incorporaron un calendario interactivo, opciones de accesibilidad, alto contraste, acceso flotante al asistente y un mecanismo para compartir la obra.

### Versión 4

Se incorporaron mejoras al panel principal utilizando los datos reales de la Escuela Barrio Limoncito.

El detalle interactivo del día permite consultar el estado de la actividad, un resumen en lenguaje sencillo, la cantidad de fotografías capturadas, las fotografías aptas para análisis y las detecciones de personas y maquinaria cuando existe información suficiente.

También se actualizaron las tarjetas de resumen para mostrar cifras calculadas automáticamente a partir de los datos disponibles, en lugar de presentar únicamente estados generales.

En coordinación con el equipo, se integró una nueva identidad visual basada en los colores y las tipografías de la Contraloría General de la República (CGR), retomando la propuesta visual desarrollada durante la Fase II.

Además, se incorporó una fotografía real de la obra en la portada, sustituyendo la ilustración cuando existe evidencia fotográfica disponible que puede cargarse correctamente.


### Versión 5

En esta versión se realizaron ajustes para que la plataforma tuviera una identidad más cercana a un portal de consulta ciudadana.

Se cambió el lema a "La obra, día a día" y se incorporó un símbolo propio relacionado con infraestructura. Se simplificaron los textos, se eliminaron subtítulos redundantes y se redujeron algunos elementos decorativos.

También se eliminó la etiqueta de prototipo académico del encabezado, conservando esta aclaración en la sección de fuentes.

El acceso al asistente se trasladó al final del contenido para evitar que quedara encima de las fotografías, los gráficos y otros controles, especialmente en dispositivos móviles.

#### La obra a través del tiempo

A partir de una sugerencia del equipo y como propuesta inspirada en el trabajo de Pablo Robles sobre la comunicación visual de cambios a lo largo del tiempo, se desarrolló un recorrido fotográfico interactivo.

Esta funcionalidad permite:

- Recorrer las fechas mediante una barra deslizante.
- Avanzar y retroceder entre los registros diarios.
- Consultar una fotografía representativa de cada fecha.
- Conocer el estado del día y su resumen.
- Identificar las fechas sin fotografías o con evidencia insuficiente.
- Corregir la orientación de las fotografías invertidas.
- Acceder a la galería conservando la fecha seleccionada.

Para seleccionar las fotografías se priorizan las imágenes aptas para análisis y las horas cercanas al mediodía. Esta selección permite mantener un criterio relativamente consistente durante el recorrido.

El componente utiliza los registros reales del archivo JSON existente y no requiere modificar los procesos de automatización ni los módulos de visualizaciones y galería.

Se mantiene la aclaración de que los cambios visibles en las fotografías no representan un porcentaje de avance contractual.

#### Archivos modificados

| Archivo | Cambio |
|---|---|
| `frontend/index.html` | Identidad visual, textos y estructura del recorrido. |
| `frontend/styles.css` | Estilos del recorrido, accesibilidad y ajustes visuales. |
| `frontend/app.js` | Actualización del lema y aviso de procedencia. |
| `frontend/recorrido.js` | Nuevo componente de exploración fotográfica. |



### Versión 6

#### La obra en 6 momentos

Como complemento al recorrido fotográfico de la V5, se incorporó una narrativa visual inspirada en el trabajo de Pablo Robles sobre el volcán Poás publicado en La Nación.

La nueva sección presenta seis fechas seleccionadas del registro real de la Escuela Barrio Limoncito, acompañadas de fotografías y anotaciones que permiten comprender el periodo monitoreado.

| Fecha | Momento |
|---|---|
| 11/09/2025 | Primer registro |
| 06/11/2025 | Problemas de visibilidad |
| 11/02/2026 | Actividad observada |
| 31/03/2026 | Actividad constructiva |
| 18/04/2026 | Cambio de orientación |
| 02/07/2026 | Último registro del periodo revisado |

Las tarjetas permiten consultar la fecha, hora, fuente, estado del día y cantidad de fotografías aptas para análisis.

Se incorporaron anotaciones específicas para explicar las limitaciones de calidad de las imágenes. Por ejemplo, la fotografía sobreexpuesta del 6 de noviembre se conserva como evidencia de los problemas de visibilidad de la cámara.

En dispositivos móviles, las tarjetas pueden recorrerse mediante desplazamiento horizontal. Cada tarjeta permite acceder directamente a su fecha en el recorrido fotográfico de la V5.

Ambas funcionalidades se complementan: la V6 ofrece una narrativa guiada y la V5 permite explorar libremente los registros diarios.

Las fechas seleccionadas no representan etapas oficiales de construcción ni porcentajes de avance contractual.

#### Archivos incorporados

| Archivo | Función |
|---|---|
| `frontend/momentos.js` | Selección de fotografías, anotaciones e interacción. |
| `frontend/momentos.css` | Distribución adaptable y estilos de las tarjetas. |
| `frontend/index.html` | Integración de la nueva sección. |

#### Pruebas funcionales

| Prueba | Resultado |
|---|---|
| Carga de las seis fotografías reales | Correcto |
| Orden cronológico y anotaciones | Correcto |
| Advertencias de calidad de las imágenes | Correcto |
| Sincronización con el recorrido deslizante | Correcto |
| Desplazamiento horizontal en celular | Correcto |
| Texto grande y alto contraste | Correcto |
| Funcionamiento del recorrido original | Correcto |

Estas pruebas corresponden a una revisión funcional interna. La mejora no sustituye la iteración requerida a partir de las pruebas formales con usuarios.



### Versión 7

#### Iteración basada en las pruebas de usabilidad

A partir de los comentarios obtenidos durante las pruebas de usabilidad, se reorganizó la página de inicio para facilitar la consulta de información por parte del ciudadano.

El objetivo fue reducir la cantidad de información presentada de forma simultánea y facilitar el acceso a los registros diarios de la obra.

| Hallazgo | Mejora implementada |
|---|---|
| Información útil poco clara | Se cambió el indicador a días que pudimos evaluar y se explicó su significado. |
| Lenguaje demasiado técnico | Se simplificaron los textos y las clasificaciones diarias. |
| Dificultad para encontrar información | Se incorporaron accesos rápidos en Inicio. |
| Interés del usuario por el calendario | Se colocó el calendario antes de las secciones fotográficas. |
| Fechas con y sin fotografías poco claras | Se incorporaron indicadores y una leyenda de disponibilidad. |
| Exceso de información en pantalla | Se creó una ventana emergente con el resumen diario y detalles opcionales. |
| Recorrido deslizante poco intuitivo | Se simplificaron los títulos e instrucciones de navegación. |

La ventana emergente presenta primero una conclusión sobre la actividad observada, seguida de la cantidad de fotografías capturadas y aptas para evaluar.

Los conteos de personas, maquinaria y las fuentes del análisis se pueden consultar mediante la opción Ver más detalles.

Cuando no existen fotografías, se indica que no es posible determinar si hubo trabajo. Esto evita interpretar la ausencia de evidencia como ausencia de actividad.

Se mantuvieron las funcionalidades desarrolladas en las versiones anteriores, incluyendo la narrativa de seis momentos y el recorrido fotográfico. También se conservaron las mejoras de los demás integrantes, como el comparador, las etiquetas de calidad y el botón Volver arriba.

Durante las pruebas se identificó un problema de carga de imágenes en Inicio. Se resolvió utilizando la configuración no-referrer, previamente utilizada en el módulo de galería.

#### Archivos modificados

| Archivo | Cambio |
|---|---|
| frontend/index.html | Reorganización de Inicio y estructura de la ventana emergente. |
| frontend/app.js | Calendario, resumen diario, navegación y carga de imágenes. |
| frontend/recorrido.js | Lenguaje claro y corrección de carga de fotografías. |
| frontend/momentos.js | Corrección de carga de fotografías. |
| frontend/usabilidad.css | Estilos de las mejoras de usabilidad. |

#### Pruebas funcionales

| Prueba | Resultado |
|---|---|
| Carga de fotografías en Inicio | Correcto |
| Calendario y ventana emergente | Correcto |
| Consulta de fotografías por fecha | Correcto |
| Visualización de detalles adicionales | Correcto |
| Consulta del 11/02/2026: 40 fotos, 19 aptas | Correcto |
| Consulta del 13/09/2025: ausencia de fotografías | Correcto |
| Alto contraste | Correcto |
| Adaptación a dispositivos móviles | Correcto |

Estas comprobaciones corresponden a pruebas funcionales internas realizadas durante la implementación. La validación posterior con usuarios permitirá determinar si las mejoras reducen las dificultades identificadas inicialmente.


#### Ajuste complementario de la versión móvil

Durante la revisión final de las visualizaciones se ajustó la distribución de la narrativa de seis momentos.

En celular, cada tarjeta ocupa el ancho disponible para facilitar su lectura individual y el desplazamiento horizontal.

Archivo actualizado: `frontend/momentos.css`.

## 4. Principios de visualización aplicados

### Jerarquía visual

Se priorizó la información más importante para la ciudadanía, como el nombre de la obra, su ubicación, la fecha del último registro disponible y los principales indicadores de actividad.

Las tarjetas permiten conocer rápidamente la situación general de la información antes de explorar registros específicos.

### Uso del color

En las primeras versiones se utilizó una paleta de colores verdes, dorados y fondos claros.

Posteriormente, se adoptó una identidad visual basada en la paleta de la CGR para mantener una mayor relación con el ecosistema de dIAra y los prototipos de la Fase II.

Los principales colores utilizados son:

- Índigo: #384A99
- Azul: #0071E3
- Naranja: #EA7305
- Fondo claro: #F5F7FA

También se incorporaron las tipografías Rubik para los títulos e Inter Tight para los textos.

Los estados de los datos se acompañan de textos y símbolos para evitar depender únicamente del color al comunicar información.

### Reducción de carga cognitiva

La información se distribuyó en diferentes secciones, tarjetas y explicaciones desplegables para evitar saturar a las personas usuarias.

Se incorporaron resúmenes en lenguaje sencillo que permiten comprender los registros sin necesidad de tener conocimientos técnicos sobre el procesamiento de imágenes.

### Interactividad

Se incorporó un calendario que permite explorar los registros por fecha y consultar los indicadores correspondientes.

Al seleccionar una fecha, el panel actualiza automáticamente el detalle del día, mostrando su estado, el resumen de lo observado y la información disponible.

### Accesibilidad

Se implementaron opciones para aumentar el tamaño del texto, activar el alto contraste y adaptar la interfaz a diferentes tamaños de pantalla.

Se realizaron pruebas funcionales de estas opciones después de integrar la nueva identidad visual.

Aunque las funcionalidades operan correctamente en las pruebas realizadas, todavía se requiere una evaluación formal de accesibilidad y usabilidad.

### Comunicación de incertidumbre

Se diferencia la actividad detectada del avance contractual de la obra.

Para evitar interpretaciones incorrectas, el detalle diario utiliza los cinco estados definidos en el módulo de datos:

- Con actividad.
- Con actividad, con fotografías de baja calidad.
- Sin actividad visible.
- No se puede saber.
- Sin datos.

Los periodos sin información no se presentan como ausencia de actividad ni como evidencia de atrasos.

Cuando las fotografías no permiten determinar lo ocurrido durante el día, se comunica esta limitación en lugar de presentar valores que puedan generar conclusiones incorrectas.

## 5. Respuesta a la retroalimentación

Se priorizó una solución web ligera, adaptable a dispositivos móviles y desarrollada con tecnologías que no requieren infraestructura compleja.

A partir de la retroalimentación recibida durante las fases anteriores, se mejoró la presentación de los indicadores, la exploración de fechas, la comunicación de incertidumbre y la claridad de la información.

También se retomó la identidad visual de la CGR para mantener una mayor coherencia entre los diferentes componentes del proyecto.

La incorporación de fotografías reales y resúmenes diarios permite que la plataforma presente información más cercana a las necesidades de la ciudadanía.

## 6. Integración de módulos y datos reales

Se conservaron los identificadores HTML acordados con el equipo y se implementó un mecanismo centralizado para compartir los datos entre los componentes de la plataforma.

Actualmente, el panel obtiene la información del archivo `data/datos_limoncito.json`, generado por el módulo de datos y automatización.

La carga de información se realiza mediante JavaScript, utilizando el objeto `window.datosDiara` y el evento `datosDiaraListos` para facilitar la integración con los demás módulos.

También se conserva el evento `diaraFechaSeleccionada`, que permite comunicar la fecha seleccionada a otros componentes de la plataforma.

La actualización de los datos se realiza mediante el workflow de GitHub Actions denominado "Datos Limoncito".

### Indicadores del panel principal

Las tarjetas de resumen presentan los siguientes indicadores:

- Días con actividad observada.
- Días con información útil.
- Días sin conclusión o sin fotografías.
- Avance contractual.

Durante las pruebas realizadas el 29 de noviembre de 2026, el conjunto de datos contenía 295 días clasificados de la siguiente manera:

| Estado | Cantidad de días |
|---|---:|
| Con actividad | 134 |
| Con actividad, con fotografías de baja calidad | 45 |
| Sin actividad visible | 7 |
| No se puede saber | 107 |
| Sin datos | 2 |
| Total | 295 |

A partir de esta información, el panel mostró 179 días con actividad observada, 186 días con información útil y 109 días sin conclusión o sin fotografías.

Los indicadores se calculan automáticamente desde el archivo JSON, por lo que estas cantidades pueden cambiar conforme se actualicen los datos.

El avance contractual se presenta como no disponible debido a que no se cuenta con información oficial suficiente para calcularlo.

## 7. Pruebas realizadas

Se realizaron pruebas locales de navegación, carga de datos, selección de fechas, indicadores dinámicos y adaptación a diferentes tamaños de pantalla.

Después de incorporar los datos reales, se verificó que el detalle diario mostrara correctamente los diferentes estados y sus respectivas limitaciones.

Entre las fechas utilizadas para las pruebas se encuentran:

| Fecha | Estado verificado |
|---|---|
| 11 de septiembre de 2025 | No se puede saber |
| 13 de septiembre de 2025 | Sin datos |
| 18 de septiembre de 2025 | Con actividad, con fotografías de baja calidad |
| 12 de febrero de 2026 | Con actividad |
| 1 de abril de 2026 | Sin actividad visible |

También se comprobó:

- Carga de datos reales desde el archivo JSON.
- Actualización automática de las tarjetas al cargar los datos.
- Funcionamiento del calendario y la selección de fechas.
- Presentación del resumen diario.
- Visualización de la cantidad de fotografías disponibles.
- Comunicación de las limitaciones de la evidencia.
- Funcionamiento de las opciones de texto grande y alto contraste.
- Adaptación de la plataforma al formato móvil.
- Integración de los colores y tipografías de la CGR.
- Carga de la fotografía real en la portada.
- Conservación de la navegación después de integrar los cambios.

Estas pruebas corresponden a una revisión técnica y funcional de la plataforma, no a las pruebas formales con usuarios del público objetivo.


### Pruebas funcionales de la V5

El 2 de diciembre de 2026 se realizaron pruebas locales del nuevo recorrido fotográfico.

| Prueba | Resultado |
|---|---|
| Cambio de fecha mediante la barra deslizante | Correcto |
| Navegación mediante flechas | Correcto |
| Carga de fotografías reales | Correcto |
| Consulta de una fecha sin fotografías | Correcto |
| Sincronización con la galería | Correcto |
| Texto grande y alto contraste | Correcto |
| Revisión de la navegación móvil | Correcto |

Estas comprobaciones corresponden a pruebas funcionales internas. No sustituyen la evaluación formal de usabilidad con personas del público objetivo.


## 8. Control de versiones y publicación

El desarrollo de la plataforma se gestionó mediante Git y GitHub, utilizando ramas independientes para facilitar el trabajo colaborativo.

La estructura inicial y las primeras versiones se desarrollaron en la rama `frontend`.

Para implementar las mejoras del detalle diario y las tarjetas con datos reales, se creó la rama `frontend-mejoras` a partir de la versión actualizada de `main`.

La identidad visual de la CGR se incorporó mediante el Pull Request #8. Posteriormente, se integraron estos cambios en la rama de mejoras, resolviendo los conflictos de código y conservando las funcionalidades desarrolladas por el equipo.

Para desarrollar la V5 se creó la rama `frontend-v5` desde `origin/main`, conservando los cambios previamente integrados por los demás integrantes.

La plataforma cuenta con publicación mediante GitHub Pages.

Las principales versiones finales se integraron mediante los siguientes Pull Requests:

| Versión | Pull Request | Mejora |
|---|---|---|
| V5 | #14 | Recorrido fotográfico interactivo |
| V6 | #17 | Narrativa visual de seis momentos |
| Mejoras del equipo | #19 | Comparador, etiquetas de calidad y aclaración del canal de WhatsApp |
| V7 | #20 | Iteración basada en las pruebas de usabilidad |

La V7 fue integrada en `main` el 14 de diciembre de 2026.

Repositorio:
https://github.com/diara-ulead-grupo3/diara-grupo3

Plataforma web:
https://diara-ulead-grupo3.github.io/diara-grupo3/frontend/

## 9. Limitaciones actuales

- La información depende de la disponibilidad y calidad de las fotografías capturadas por la cámara.
- Los modelos de inteligencia artificial pueden presentar errores en sus detecciones.
- La ausencia de actividad visible no demuestra que la obra se encuentre detenida.
- Las fotografías no permiten calcular el avance contractual.
- No se puede determinar la actividad fuera del horario de captura de la cámara.
- El asistente y el canal de WhatsApp forman parte de un prototipo académico, no de un servicio oficial de la CGR.
- La prueba de usabilidad del 9 de diciembre se realizó con una persona invitada, por lo que sus resultados son indicativos y no generalizables.
- Las mejoras de la V7 fueron comprobadas mediante pruebas funcionales internas. Queda pendiente repetir las tareas con usuarios para evaluar su impacto.
- La accesibilidad se revisó mediante pruebas internas de texto grande, alto contraste y adaptación móvil. Esto no constituye una certificación formal de accesibilidad.

## 10. Estado final y próximos pasos

La plataforma web cuenta con datos reales, actualización automatizada, visualizaciones interactivas, calendario, galería fotográfica, comparador, recorrido temporal y asistente ciudadano.

Las versiones V5, V6 y V7 se encuentran integradas en la rama principal. La V7 incorpora mejoras derivadas de los hallazgos de usabilidad, dando prioridad a la comprensión del ciudadano y reduciendo la cantidad de información presentada de forma simultánea.

Como actividades de cierre y mejora futura se identifican:

- Verificar la carga de datos y el funcionamiento de todos los módulos en la versión publicada.
- Coordinar las correcciones pendientes de los demás módulos.
- Repetir las tareas de usabilidad con usuarios para evaluar las mejoras implementadas.
- Ampliar la cantidad y diversidad de participantes en futuras evaluaciones.
- Mantener la automatización y verificar la disponibilidad de las fuentes.
- Incorporar información contractual oficial si se dispone de una fuente autorizada.
- Consolidar la documentación y los entregables finales del proyecto.

## 11. Conclusión

El desarrollo de la plataforma permitió pasar de una estructura inicial con datos simulados a una solución interactiva que utiliza información real de la Escuela Barrio Limoncito.

Las mejoras realizadas permiten que la ciudadanía consulte los registros de una manera más sencilla, comprenda los estados de actividad y conozca las limitaciones de la información disponible.

La integración de la identidad visual de la CGR también permite mantener una mayor coherencia con los prototipos desarrollados en las fases anteriores y con el trabajo realizado por los demás integrantes del equipo.
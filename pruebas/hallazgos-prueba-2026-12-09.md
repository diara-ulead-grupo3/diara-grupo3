# Hallazgos de la prueba de usabilidad del 9-dic-2026

Prueba con **una persona invitada** (P01) durante la clase del 9-dic-2026, sobre la plataforma publicada (main `3a1afe1`, versión V6). Se aplicó el protocolo del grupo (`protocolo-usabilidad.md`): tareas 2.1, 2.2, 2.3, 2.5 y G1, más una tarea nueva para el asistente (A1), que el protocolo no incluía porque es anterior al chatbot. El comparador (tarea 2.4) también se usó.

Con un solo participante los hallazgos son **indicativos**, no concluyentes. Durante la sesión se registraron comentarios del participante; no se registraron tiempos, dispositivo ni el resultado de cada tarea, y no se completan después para no inventar datos. El detalle está en `registro-usabilidad.csv`.

## Hallazgos priorizados

| # | Hallazgo | Prioridad | Mejora propuesta | Responsable |
|---|---|---|---|---|
| 1 | El comparador resulta confuso y ofrece fechas sin fotos | Alta | Mostrar solo fechas con fotos y explicar en una línea qué hace | Walter |
| 2 | En Actividad detectada no es claro qué hace cada control | Alta | Un solo control de periodo y una frase de ayuda por control | Guadalupe |
| 3 | No es claro qué significan las tarjetas debajo de las fotos | Alta | Etiquetas en lenguaje claro o una leyenda visible | Walter |
| 4 | Los gráficos son muy complejos para un usuario común | Media | Cada gráfico empieza con una frase que responde la pregunta; el detalle va en "Ver más" | Guadalupe |
| 5 | Hay que bajar mucho y volver arriba a mano | Media | Botón "Volver arriba" y accesos rápidos en las páginas largas | Reychell |
| 6 | No le interesa tanto cuántas personas hay en la foto | Insight | Destacar si hubo trabajo ese día por encima de los conteos | Equipo |
| 7 | Le gusta la vista del calendario | Fortaleza | Mantenerlo y hacerlo más visible como entrada principal | Guadalupe |

## Relación con otros resultados

- El hallazgo 6 coincide con la validación de los modelos (`documentacion/datos-automatizacion.md`, sección 6): para decidir si hubo trabajo, el modelo abierto gratuito acierta casi igual que Gemini (78 % contra 83 % en 60 fotos). Lo que más le importa al ciudadano es justo lo que el esquema híbrido resuelve sin costo.
- El hallazgo 1 retoma un problema de la prueba de septiembre (relacionar fotos con fechas).

## Iteración

- **Recomendada:** hallazgo 1, que el comparador ofrezca solo fechas con fotos. Es concreta y se valida repitiendo la tarea 2.4.
- **Rápida adicional:** hallazgo 5, botón "Volver arriba".
- Cada corrección se marcará como "implementada" y solo pasará a "validada" cuando se repita la tarea con un usuario.

## Estado de las mejoras (14-dic-2026)

| # | Mejora | Estado |
|---|---|---|
| 1 | Comparador solo con días que tienen fotos | Implementada (PR del 13-dic); pendiente de validar con usuarios |
| 2 | Controles de Actividad más claros | Implementada: selector de periodo simplificado y ayuda contextual; pendiente de validar con usuarios |
| 3 | Tarjetas de las fotos en lenguaje claro, con leyenda | Implementada (PR del 13-dic); pendiente de validar con usuarios |
| 4 | Gráficos más simples, con frase de respuesta | Implementada: conclusiones prioritarias y gráficos desplegables; pendiente de validar con usuarios |
| 5 | Botón «Volver arriba» | Implementada por Allan (`9798e2c`, 13-dic); pendiente de validar |
| 6 | Destacar si hubo trabajo por encima de los conteos | Implementada en V7 (PR #20); comprobación funcional interna realizada; pendiente de validar con usuarios |
| 7 | Más protagonismo al calendario | Implementada en V7 (PR #20); calendario priorizado y resumen diario interactivo; pendiente de validar con usuarios |

Además se corrigió el texto del QR de WhatsApp y la respuesta del asistente sobre cómo reportar: ahora dicen que es un canal de prueba del prototipo académico, no un canal oficial de la Contraloría, y remiten a www.cgr.go.cr para denuncias formales.


## Mejoras de la plataforma web (V7)

El 14 de diciembre se integró el PR #20, que complementa las correcciones anteriores mediante:

- Reorganización de Inicio para dar mayor prioridad al calendario.
- Indicadores y textos en lenguaje sencillo.
- Accesos rápidos que complementan el botón Volver arriba.
- Diferenciación entre fechas con fotografías, sin fotografías y sin registros.
- Ventana emergente con el resumen del día y acceso a las fotografías.
- Información detallada disponible de manera opcional.
- Instrucciones más claras para el recorrido fotográfico.

Se realizaron comprobaciones funcionales internas, incluyendo consultas de fechas con y sin fotografías, navegación hacia la galería, alto contraste y adaptación móvil.

Estas comprobaciones no sustituyen una nueva prueba con usuarios. No se presentan tiempos ni resultados de una segunda evaluación que todavía no se ha realizado.

Documentación complementaria: `documentacion/plataforma-web.md`, sección Versión 7.

## Iteración de las visualizaciones

Se implementaron las correcciones correspondientes a los hallazgos 2 y 4 mediante un selector de periodo simplificado y conclusiones sencillas antes de los gráficos.

Adicionalmente, se separaron el calendario y los hitos, se incorporaron ventanas emergentes, se simplificó el panel de Seguridad y se corrigieron problemas de distribución móvil.

Se verificaron periodos personalizados y fechas sin fotografías. Los porcentajes que no pueden calcularse por falta de evidencia se presentan como Sin información.

Los siete hallazgos priorizados cuentan con mejoras implementadas. Su validación posterior con usuarios sigue pendiente.

Documentación complementaria: `documentacion/visualizaciones.md`, sección 12.

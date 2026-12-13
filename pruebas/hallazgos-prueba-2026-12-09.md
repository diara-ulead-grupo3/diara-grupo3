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

## Estado de las mejoras (13-dic-2026)

| # | Mejora | Estado |
|---|---|---|
| 1 | Comparador solo con días que tienen fotos | Implementada (PR del 13-dic); pendiente de validar con usuarios |
| 2 | Controles de Actividad más claros | Pendiente (Guadalupe) |
| 3 | Tarjetas de las fotos en lenguaje claro, con leyenda | Implementada (PR del 13-dic); pendiente de validar con usuarios |
| 4 | Gráficos más simples, con frase de respuesta | Pendiente (Guadalupe) |
| 5 | Botón «Volver arriba» | Implementada por Allan (`9798e2c`, 13-dic); pendiente de validar |
| 6 | Destacar si hubo trabajo por encima de los conteos | En la V7 de Reychell |
| 7 | Más protagonismo al calendario | En la V7 de Reychell |

Además se corrigió el texto del QR de WhatsApp y la respuesta del asistente sobre cómo reportar: ahora dicen que es un canal de prueba del prototipo académico, no un canal oficial de la Contraloría, y remiten a www.cgr.go.cr para denuncias formales.

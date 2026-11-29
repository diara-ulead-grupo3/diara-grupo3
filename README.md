
# dIAra - Grupo 3

Proyecto integrador de Visualización de Datos
LEAD University - III Cuatrimestre 2026

## Objetivo

Desarrollar una plataforma de monitoreo ciudadano de obras públicas que permita consultar, comprender y visualizar la información generada por dIAra de manera accesible, transparente e interactiva.

## Integrantes

- Allan Montes Monge
- Carmen Casco García
- Reychell Segura Fernández
- Walter Bowyer
- Luis Rodríguez Dávila

## Distribución del trabajo

| Integrante | Responsabilidad | Rama |
|---|---|---|
| LUIS | Datos y automatización | datos-automatizacion |
| REYCHELL | Plataforma web | frontend |
| GUADALUPE | Visualizaciones interactivas | visualizaciones |
| ALLAN | Chatbot, WhatsApp y QR | chatbot-notificaciones |
| WALTER | Galería y usabilidad | galeria-usabilidad |

## Estructura del repositorio

- data/: Datos originales y procesados.
- scripts/: Extracción, limpieza y automatización.
- frontend/: Plataforma web.
- visualizaciones/: Gráficos y línea de tiempo.
- chatbot/: Asistente ciudadano.
- notificaciones/: Alertas y WhatsApp.
- galeria/: Evidencia fotográfica y comparador.
- pruebas/: Pruebas de usabilidad.
- documentacion/: Informes y evidencias.

## Reglas de trabajo

1. Cada integrante debe trabajar en su rama asignada.
2. No realizar cambios directamente en main.
3. Documentar los cambios realizados.
4. Integrar los cambios mediante Pull Requests.
5. No subir contraseñas, tokens ni claves de API.
6. Identificar claramente los datos simulados.
7. Mantener actualizada la documentación.
8. Cada integrante debe probar su módulo antes de integrarlo.

**Excepción a la regla 2 (acordada el 28-nov-2026):** el workflow "Datos Limoncito" guarda todos los días
los datos actualizados directamente en `main`. Solo puede tocar archivos de `data/` (si intenta otra cosa, se
cancela) y nunca cambia código. Así la plataforma publicada muestra siempre los datos del día.

## Plataforma y datos

- Plataforma publicada (GitHub Pages desde `main`): https://diara-ulead-grupo3.github.io/diara-grupo3/frontend/
- Datos reales: `data/datos_limoncito.json` (un registro por día), `data/fotos_limoncito.json` y
  `data/alertas_limoncito.json`. `data/datos_demo.json` son datos simulados, solo para pruebas.
- Cómo se generan: `documentacion/datos-automatizacion.md`.

## Fechas importantes

- 3 de diciembre: Desarrollo individual.
- 5 de diciembre: Integración de módulos.
- 6 de diciembre: Pruebas de usabilidad.
- 7 de diciembre: Correcciones e iteraciones.
- 8 de diciembre: Documentación final.
- 9 de diciembre: Entrega de la Fase III.
- 15 de diciembre: Defensa ejecutiva.

## Principio fundamental

La actividad detectada por dIAra no equivale al avance contractual de una obra pública.

/* ============================================================
   Asistente ciudadano dIAra — lógica del chatbot
   Autor: Allan Montes · Grupo 3 · LEAD University
   Datos reales: ../data/datos_limoncito.json (actualizado a diario)
   ============================================================ */

const URL_DATOS = "../data/datos_limoncito.json";
const URL_CONOCIMIENTO = "conocimiento.json";

let conocimiento = null;
let datosObra = null;

/* ---------- utilidades ---------- */
const normalizar = (texto) =>
  texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const formatearFecha = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString("es-CR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

/* ---------- interfaz ---------- */
const contMensajes = document.getElementById("mensajes");
const contOpciones = document.getElementById("opciones");
const form = document.getElementById("form-chat");
const entrada = document.getElementById("entrada");

function agregarMensaje(texto, quien = "bot") {
  const div = document.createElement("div");
  div.className = `msg ${quien}`;
  div.textContent = texto;
  contMensajes.appendChild(div);
  contMensajes.scrollTop = contMensajes.scrollHeight;
}

function mostrarOpciones(opciones) {
  contOpciones.innerHTML = "";
  opciones.forEach((texto) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = texto;
    btn.addEventListener("click", () => procesar(texto));
    contOpciones.appendChild(btn);
  });
}

/* ---------- carga de datos ---------- */
async function cargarDatos() {
  const [respConoc, respDatos] = await Promise.all([
    fetch(URL_CONOCIMIENTO),
    fetch(URL_DATOS),
  ]);
  conocimiento = await respConoc.json();
  datosObra = await respDatos.json();
}

function ultimoRegistro() {
  const regs = [...datosObra.registros].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return regs[regs.length - 1];
}

/* ---------- consultas sobre la obra (datos reales) ---------- */
function estadoHoy() {
  const r = ultimoRegistro();
  return `📅 ${formatearFecha(r.fecha)} — ${datosObra.obra.nombre}\n\n` +
    `Estado: ${r.estado_dia_texto}\n` +
    `Fotos tomadas: ${r.n_fotos} (usables: ${r.n_fotos_usables})\n` +
    (r.personas_detectadas != null ? `Personas detectadas: ${r.personas_detectadas} (fuente: ${r.fuente_personas})\n` : "") +
    (r.maquinaria_lista && r.maquinaria_lista.length ? `Maquinaria visible: ${r.maquinaria_lista.join(", ")}\n` : "") +
    (r.alertas && r.alertas.length ? `⚠️ Alertas del día: ${r.alertas.join(", ")}\n` : "") +
    `\n${r.resumen_dia}`;
}

function resumenSemana() {
  const regs = [...datosObra.registros].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-7);
  const lineas = regs.map((r) => `• ${r.fecha}: ${r.estado_dia_texto}`);
  return "Últimos 7 días registrados:\n\n" + lineas.join("\n") +
    "\n\nRecordá: la actividad detectada no equivale al avance contractual.";
}

function alertasRecientes() {
  const regs = [...datosObra.registros].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-30);
  const conAlertas = regs.filter((r) => r.alertas && r.alertas.length);
  if (!conAlertas.length) return "No hay alertas registradas en los últimos 30 días. ✅";
  const resumen = {};
  conAlertas.forEach((r) =>
    r.alertas.forEach((a) => (resumen[a] = (resumen[a] || 0) + 1))
  );
  return "Alertas de los últimos 30 días (códigos de cámara):\n\n" +
    Object.entries(resumen).map(([k, v]) => `• ${k}: ${v} día(s)`).join("\n");
}

/* ---------- motor de respuestas ---------- */
function buscarEnConocimiento(texto) {
  const t = normalizar(texto);
  let mejor = null, mayorCoincidencia = 0;
  for (const regla of conocimiento.reglas) {
    const coincidencias = regla.keywords.filter((k) => t.includes(normalizar(k))).length;
    if (coincidencias > mayorCoincidencia) {
      mayorCoincidencia = coincidencias;
      mejor = regla.respuesta;
    }
  }
  return mejor;
}

function procesar(texto) {
  agregarMensaje(texto, "user");
  const t = normalizar(texto);
  let respuesta;

  if (t.includes("estado") || t.includes("hoy")) respuesta = estadoHoy();
  else if (t.includes("semana") || t.includes("ultimos")) respuesta = resumenSemana();
  else if (t.includes("alerta")) respuesta = alertasRecientes();
  else respuesta = buscarEnConocimiento(texto);

  if (!respuesta) {
    respuesta = conocimiento.respuesta_default;
    setTimeout(() => agregarMensaje(conocimiento.saludo), 600);
  }
  setTimeout(() => agregarMensaje(respuesta), 400);
}

/* ---------- inicio ---------- */
(async function iniciar() {
  try {
    await cargarDatos();
    agregarMensaje(conocimiento.saludo);
    mostrarOpciones(conocimiento.opciones_rapidas);
  } catch (e) {
    agregarMensaje("⚠️ No se pudieron cargar los datos de la obra. Verificá tu conexión o que el archivo data/datos_limoncito.json exista.");
  }
})();

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = entrada.value.trim();
  if (!texto) return;
  entrada.value = "";
  procesar(texto);
});

/**
 * Cinema Seat Manager - Sistema de Reserva de Asientos
 *
 * Representación de la sala como matriz bidimensional:
 *  - 8 filas (0-7) y 10 columnas (0-9)
 *  - 0 = asiento disponible (Libre)
 *  - 1 = asiento ocupado
 */

// ─────────────────────────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────────────────────────

const FILAS = 8;
const COLUMNAS = 10;

// ─────────────────────────────────────────────────────────────
// FUNCIONES DEL NÚCLEO (misma lógica que la versión de consola)
// ─────────────────────────────────────────────────────────────

/** Crea una matriz bidimensional de 8x10 con todos los asientos en 0. */
function inicializarSala(filas: number = FILAS, columnas: number = COLUMNAS): number[][] {
  const sala: number[][] = [];
  for (let f = 0; f < filas; f++) {
    const fila: number[] = [];
    for (let c = 0; c < columnas; c++) {
      fila.push(0);
    }
    sala.push(fila);
  }
  return sala;
}

/** Marca un asiento como ocupado (1) con validación. Retorna true si fue exitoso. */
function reservarAsiento(sala: number[][], fila: number, columna: number): boolean {
  if (fila < 0 || fila >= sala.length || columna < 0 || columna >= sala[0].length) {
    return false;
  }
  if (sala[fila][columna] === 1) {
    return false;
  }
  sala[fila][columna] = 1;
  return true;
}

/** Cuenta asientos ocupados y disponibles. Retorna un objeto JSON. */
function contarAsientos(sala: number[][]): { ocupados: number; disponibles: number } {
  let ocupados = 0;
  const total = sala.length * sala[0].length;
  for (const fila of sala) {
    for (const asiento of fila) {
      if (asiento === 1) ocupados++;
    }
  }
  return { ocupados, disponibles: total - ocupados };
}

/** Busca dos asientos libres contiguos horizontalmente. Retorna JSON o null. */
function buscarContiguos(sala: number[][]): { fila: number; columna1: number; columna2: number } | null {
  for (let f = 0; f < sala.length; f++) {
    for (let c = 0; c < sala[0].length - 1; c++) {
      if (sala[f][c] === 0 && sala[f][c + 1] === 0) {
        return { fila: f, columna1: c, columna2: c + 1 };
      }
    }
  }
  return null;
}

// ─────────────────────────────────────────────────────────────
// ESTADO DE LA APLICACIÓN (variables globales)
// ─────────────────────────────────────────────────────────────

/** Matriz bidimensional que representa la sala (única estructura de datos). */
let sala: number[][] = inicializarSala();

/** Metadatos de la sesión actual en formato JSON. */
let seleccion: { fila: number; columna: number } | null = null;

/** Mapea índice 0-7 a letra A-H */
const letras = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** Retorna etiqueta tipo "Fila B, Asiento 5" */
function etiquetaAsiento(fila: number, columna: number): string {
  return `Fila ${letras[fila]}, Asiento ${columna + 1}`;
}

// ─────────────────────────────────────────────────────────────
// FUNCIONES DE INTERFAZ (manipulación del DOM)

/** Renderiza el mapa visual de asientos en el DOM.
 *  - Filas etiquetadas A-H (0→A, 1→B, ...)
 *  - Columnas etiquetadas 1-10
 *  - Selección con acento índigo
 */
function renderizarSala(): void {
  const contenedor = document.getElementById("seat-map");
  if (!contenedor) return;

  contenedor.innerHTML = "";

  for (let f = 0; f < sala.length; f++) {
    // Contenedor de la fila
    const filaDiv = document.createElement("div");
    filaDiv.className = "flex items-center gap-1.5 sm:gap-2";

    // Etiqueta de fila (A-H)
    const label = document.createElement("span");
    label.className = "w-6 text-center text-[10px] font-bold text-slate-600 select-none sm:w-7 sm:text-xs";
    label.textContent = letras[f];
    filaDiv.appendChild(label);

    for (let c = 0; c < sala[0].length; c++) {
      const asiento = document.createElement("button");
      asiento.dataset.fila = `${f}`;
      asiento.dataset.columna = `${c}`;

      const ocupado = sala[f][c] === 1;
      const seleccionado = seleccion !== null && seleccion.fila === f && seleccion.columna === c;

      // Clases base del asiento
      let clases = "seat-btn rounded-xl border font-bold focus:outline-none focus:ring-2 select-none flex items-center justify-center transition-all duration-150 ";

      // Tamaños responsivos
      clases += "h-8 w-8 text-[10px] sm:h-10 sm:w-10 sm:text-xs ";

      if (ocupado) {
        clases += "border-rose-500/30 bg-gradient-to-br from-rose-500/20 to-rose-700/20 text-rose-400/50 cursor-not-allowed shadow-inner shadow-rose-900/30 focus:ring-rose-400/40 ";
      } else if (seleccionado) {
        clases += "border-indigo-400/60 bg-gradient-to-br from-indigo-400/30 to-indigo-600/30 text-indigo-300 ring-2 ring-indigo-400/50 shadow-lg shadow-indigo-400/20 scale-110 animate-seat-pop focus:ring-indigo-400/50 ";
      } else {
        clases += "border-emerald-500/30 bg-gradient-to-br from-emerald-400/15 to-emerald-600/15 text-emerald-400/70 cursor-pointer hover:from-emerald-400/30 hover:to-emerald-600/30 hover:border-emerald-400/50 hover:text-emerald-300 hover:shadow-lg hover:shadow-emerald-500/15 hover:scale-110 focus:ring-emerald-400/40 ";
      }

      asiento.className = clases.trim();
      asiento.textContent = `${c + 1}`; // Columnas 1-10

      if (!ocupado) {
        asiento.addEventListener("click", () => manejarClickAsiento(f, c));
      }

      filaDiv.appendChild(asiento);
    }

    contenedor.appendChild(filaDiv);
  }
}

/** Actualiza las estadísticas y la barra de progreso de ocupación. */
function actualizarEstadisticas(): void {
  const barra = document.getElementById("barra-ocupacion");
  const porcentajeEl = document.getElementById("porcentaje-ocupacion");
  const disponiblesEl = document.getElementById("num-disponibles");
  const ocupadosEl = document.getElementById("num-ocupados");

  const conteo = contarAsientos(sala);
  const total = conteo.ocupados + conteo.disponibles;
  const porcentaje = total > 0 ? Math.round((conteo.ocupados / total) * 100) : 0;

  // Actualizar barra de progreso
  if (barra) {
    barra.style.width = `${porcentaje}%`;
    if (porcentaje < 50) {
      barra.className = "h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500 ease-out";
    } else if (porcentaje < 80) {
      barra.className = "h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500 ease-out";
    } else {
      barra.className = "h-full rounded-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all duration-500 ease-out";
    }
  }

  // Porcentaje
  if (porcentajeEl) {
    porcentajeEl.textContent = `${porcentaje}%`;
  }

  // Disponibles / Ocupados
  if (disponiblesEl) disponiblesEl.textContent = `${conteo.disponibles}`;
  if (ocupadosEl) ocupadosEl.textContent = `${conteo.ocupados}`;
}

/** Actualiza el botón de reservar según si hay selección. */
function actualizarBotonReservar(): void {
  const btn = document.getElementById("btn-reservar") as HTMLButtonElement;
  if (!btn) return;
  btn.disabled = seleccion === null;
}

/** Muestra un toast flotante que desaparece automáticamente. */
function mostrarToast(texto: string, tipo: "exito" | "error" | "info"): void {
  const contenedor = document.getElementById("toast-container");
  if (!contenedor) return;

  const colores = {
    exito: "border-emerald-500/30 bg-gray-900/95 text-emerald-300 shadow-lg shadow-emerald-900/20",
    error: "border-rose-500/30 bg-gray-900/95 text-rose-300 shadow-lg shadow-rose-900/20",
    info: "border-sky-500/30 bg-gray-900/95 text-sky-300 shadow-lg shadow-sky-900/20",
  };

  const iconos = {
    exito: `<svg class="inline h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>`,
    error: `<svg class="inline h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/></svg>`,
    info: `<svg class="inline h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"/></svg>`,
  };

  // Crear el toast
  const toast = document.createElement("div");
  toast.className = `toast-enter pointer-events-auto flex w-full items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium backdrop-blur-xl ${colores[tipo]}`;
  toast.innerHTML = `${iconos[tipo]}<span>${texto}</span>`;

  // Añadir al contenedor
  contenedor.appendChild(toast);

  // Auto-eliminar después de 3 segundos
  setTimeout(() => {
    toast.className = toast.className.replace("toast-enter", "toast-exit");
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3000);
}

// ─────────────────────────────────────────────────────────────
// MANEJADORES DE EVENTOS
// ─────────────────────────────────────────────────────────────

/** Maneja el clic en un asiento del mapa. */
function manejarClickAsiento(fila: number, columna: number): void {
  // Si ya está seleccionado, lo deseleccionamos
  if (seleccion !== null && seleccion.fila === fila && seleccion.columna === columna) {
    seleccion = null;
  } else {
    seleccion = { fila, columna };
    mostrarToast(`Asiento seleccionado: ${etiquetaAsiento(fila, columna)}`, "info");
  }

  renderizarSala();
  actualizarBotonReservar();
}

/** Reserva el asiento actualmente seleccionado. */
function manejarReservar(): void {
  if (seleccion === null) return;

  const { fila, columna } = seleccion;

  if (reservarAsiento(sala, fila, columna)) {
    mostrarToast(`Asiento en ${etiquetaAsiento(fila, columna)} reservado con éxito.`, "exito");
    seleccion = null;
    renderizarSala();
    actualizarEstadisticas();
    actualizarBotonReservar();
  } else {
    mostrarToast(`El asiento en ${etiquetaAsiento(fila, columna)} ya está ocupado.`, "error");
    seleccion = null;
    renderizarSala();
    actualizarBotonReservar();
  }
}

/** Busca y reserva automáticamente un par de asientos contiguos. */
function manejarBuscarContiguos(): void {
  const par = buscarContiguos(sala);

  if (par === null) {
    mostrarToast("No hay asientos contiguos disponibles en la sala.", "error");
    seleccion = null;
    renderizarSala();
    actualizarBotonReservar();
    return;
  }

  // Reservar ambos asientos
  reservarAsiento(sala, par.fila, par.columna1);
  reservarAsiento(sala, par.fila, par.columna2);

  mostrarToast(
    `Pareja reservada: ${etiquetaAsiento(par.fila, par.columna1)} y ${etiquetaAsiento(par.fila, par.columna2)}.`,
    "exito"
  );

  seleccion = null;
  renderizarSala();
  actualizarEstadisticas();
  actualizarBotonReservar();
}

/** Reinicia la sala a su estado inicial. */
function manejarReiniciar(): void {
  sala = inicializarSala();
  seleccion = null;
  renderizarSala();
  actualizarEstadisticas();
  actualizarBotonReservar();
  mostrarToast("Sala reiniciada. Todos los asientos están disponibles.", "info");
}

// ─────────────────────────────────────────────────────────────
// INICIALIZACIÓN
// ─────────────────────────────────────────────────────────────

function inicializar(): void {
  // Registrar event listeners
  document.getElementById("btn-reservar")?.addEventListener("click", manejarReservar);
  document.getElementById("btn-contiguos")?.addEventListener("click", manejarBuscarContiguos);
  document.getElementById("btn-reiniciar")?.addEventListener("click", manejarReiniciar);

  // Renderizar estado inicial
  renderizarSala();
  actualizarEstadisticas();
  actualizarBotonReservar();
}

// Esperar a que el DOM esté listo
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inicializar);
} else {
  inicializar();
}

export {};

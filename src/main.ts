/**
 * Cinema Seat Manager - Sistema de Reserva de Asientos
 *
 * Representación de la sala como matriz bidimensional:
 *  - 8 filas (0-7) y 10 columnas (0-9)
 *  - 0 = asiento disponible (Libre)
 *  - 1 = asiento ocupado
 */

// ─────────────────────────────────────────────────────────────
// FUNCIONES DEL SISTEMA
// ─────────────────────────────────────────────────────────────

/**
 * inicializarSala - Crea una matriz bidimensional de 8x10
 * con todos los asientos en 0 (disponibles).
 * @param filas - Número de filas (por defecto 8)
 * @param columnas - Número de columnas (por defecto 10)
 * @returns Matriz bidimensional representando la sala
 */
function inicializarSala(filas: number = 8, columnas: number = 10): number[][] {
  const sala: number[][] = [];
  for (let f = 0; f < filas; f++) {
    const fila: number[] = [];
    for (let c = 0; c < columnas; c++) {
      fila.push(0); // 0 = disponible
    }
    sala.push(fila);
  }
  return sala;
}

/**
 * mostrarSala - Imprime el estado actual de la sala en consola.
 * Usa X para asientos ocupados y L para asientos libres.
 * Muestra números de fila y columna para identificar cada posición.
 * @param sala - Matriz bidimensional de la sala
 */
function mostrarSala(sala: number[][]): void {
  const filas = sala.length;
  const columnas = sala[0].length;

  // Encabezado con números de columna
  let encabezado = "     ";
  for (let c = 0; c < columnas; c++) {
    encabezado += `${c.toString().padStart(2)} `;
  }
  console.log(encabezado);
  console.log("     " + "---".repeat(columnas));

  // Dibuja cada fila con su número y el estado de cada asiento
  for (let f = 0; f < filas; f++) {
    let linea = `Fila ${f.toString().padStart(2)}|`;
    for (let c = 0; c < columnas; c++) {
      linea += sala[f][c] === 1 ? "  X " : "  L ";
    }
    console.log(linea);
  }
}

/**
 * reservarAsiento - Marca un asiento como ocupado (1) si está disponible.
 * Incluye validación de rango y de disponibilidad.
 * @param sala - Matriz bidimensional de la sala
 * @param fila - Número de fila del asiento
 * @param columna - Número de columna del asiento
 * @returns true si la reserva fue exitosa, false si falló
 */
function reservarAsiento(sala: number[][], fila: number, columna: number): boolean {
  const filas = sala.length;
  const columnas = sala[0].length;

  // Validar que fila y columna estén dentro del rango de la sala
  if (fila < 0 || fila >= filas || columna < 0 || columna >= columnas) {
    console.log(`  Error: La posición (fila ${fila}, columna ${columna}) está fuera de la sala.`);
    return false;
  }

  // Validar si el asiento ya está ocupado
  if (sala[fila][columna] === 1) {
    console.log(`  Error: El asiento en fila ${fila}, columna ${columna} ya está ocupado.`);
    return false;
  }

  // Reservar: cambiar de 0 a 1
  sala[fila][columna] = 1;
  console.log(`  Éxito: Asiento en fila ${fila}, columna ${columna} reservado correctamente.`);
  return true;
}

/**
 * contarAsientos - Cuenta los asientos ocupados y disponibles en toda la sala.
 * @param sala - Matriz bidimensional de la sala
 * @returns Objeto con { ocupados, disponibles }
 */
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

/**
 * buscarContiguos - Busca dos asientos libres consecutivos horizontalmente.
 * Recorre la sala fila por fila, de izquierda a derecha,
 * y devuelve el primer par que encuentra.
 * @param sala - Matriz bidimensional de la sala
 * @returns Objeto con la posición del par, o null si no hay
 */
function buscarContiguos(sala: number[][]): { fila: number; columna1: number; columna2: number } | null {
  const filas = sala.length;
  const columnas = sala[0].length;

  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas - 1; c++) {
      // Si el asiento actual y el siguiente están libres (0)
      if (sala[f][c] === 0 && sala[f][c + 1] === 0) {
        console.log(`  Asientos contiguos encontrados: fila ${f}, columnas ${c} y ${c + 1}`);
        return { fila: f, columna1: c, columna2: c + 1 };
      }
    }
  }

  console.log("  No hay asientos contiguos disponibles en la sala.");
  return null;
}

// ─────────────────────────────────────────────────────────────
// FUNCIONES AUXILIARES PARA PRUEBAS
// ─────────────────────────────────────────────────────────────

/**
 * ocuparAsientos - Marca como ocupados una lista de asientos.
 * Útil para preparar escenarios de prueba rápidamente.
 * @param sala - Matriz bidimensional de la sala
 * @param asientos - Arreglo de pares [fila, columna] a ocupar
 */
function ocuparAsientos(sala: number[][], asientos: [number, number][]): void {
  for (const [f, c] of asientos) {
    if (f >= 0 && f < sala.length && c >= 0 && c < sala[0].length) {
      sala[f][c] = 1;
    }
  }
}

/**
 * ejecutarEscenario - Ejecuta todas las pruebas sobre una sala y muestra
 * los resultados de forma estructurada.
 */
function ejecutarEscenario(
  titulo: string,
  sala: number[][]
): void {
  const separador = "═".repeat(50);
  console.log(`\n${separador}`);
  console.log(`  ESCENARIO: ${titulo}`);
  console.log(`${separador}\n`);

  // 1. Mostrar la sala
  console.log("--- Estado de la sala ---");
  mostrarSala(sala);

  // 2. Conteo de asientos
  const conteo = contarAsientos(sala);
  console.log(`\n--- Conteo ---`);
  console.log(`  Ocupados: ${conteo.ocupados}  |  Disponibles: ${conteo.disponibles}  |  Total: ${conteo.ocupados + conteo.disponibles}`);

  // 3. Búsqueda de asientos contiguos
  console.log(`\n--- Búsqueda de asientos contiguos ---`);
  const par = buscarContiguos(sala);

  // 4. Si hay contiguos, intentar reservarlos
  if (par) {
    console.log(`\n--- Reservando los contiguos encontrados ---`);
    reservarAsiento(sala, par.fila, par.columna1);
    reservarAsiento(sala, par.fila, par.columna2);

    // Mostrar cómo quedó después de la reserva
    console.log(`\n--- Estado después de reservar contiguos ---`);
    mostrarSala(sala);
    const conteoFinal = contarAsientos(sala);
    console.log(`\n  Ocupados: ${conteoFinal.ocupados}  |  Disponibles: ${conteoFinal.disponibles}`);
  }
}

// ─────────────────────────────────────────────────────────────
// PRUEBAS CON DISTINTOS ESCENARIOS
// ─────────────────────────────────────────────────────────────

// =============================================================
// ESCENARIO 1: Sala vacía
// =============================================================
const sala1 = inicializarSala();
ejecutarEscenario("Sala vacía (todos los asientos disponibles)", sala1);

// =============================================================
// ESCENARIO 2: Sala parcialmente ocupada
// =============================================================
const sala2 = inicializarSala();
ocuparAsientos(sala2, [
  [0, 0], [0, 1],           // Esquina superior izquierda
  [2, 3], [2, 4],           // Bloque ocupado en fila 2
  [4, 7], [4, 8], [4, 9],   // Esquina superior derecha de fila 4
  [6, 0], [6, 9],           // Extremos de fila 6
  [7, 5],                    // Un asiento suelto en fila 7
]);
ejecutarEscenario("Sala parcialmente ocupada", sala2);

// =============================================================
// ESCENARIO 3: Sala casi llena con solo asientos sueltos
// =============================================================
const sala3 = inicializarSala();
// Ocupamos todos los asientos excepto algunos sueltos (no contiguos)
const todasLasPosiciones: [number, number][] = [];
for (let f = 0; f < 8; f++) {
  for (let c = 0; c < 10; c++) {
    todasLasPosiciones.push([f, c]);
  }
}
// Dejamos libres solo asientos que NO sean contiguos entre sí
// (0,0), (0,2), (0,4), (0,6), (0,8) - pares e impares alternados
const libres = new Set(["0,0", "0,2", "0,4", "0,6", "0,8", "3,3", "5,7", "7,9"]);
const aOcupar = todasLasPosiciones.filter(([f, c]) => !libres.has(`${f},${c}`));
ocuparAsientos(sala3, aOcupar);
ejecutarEscenario("Sala casi llena (solo asientos sueltos disponibles)", sala3);

// =============================================================
// ESCENARIO 4: Sala completamente llena
// =============================================================
const sala4 = inicializarSala();
// Ocupar absolutamente todos los asientos
for (let f = 0; f < 8; f++) {
  for (let c = 0; c < 10; c++) {
    sala4[f][c] = 1;
  }
}
ejecutarEscenario("Sala completamente llena (sin asientos disponibles)", sala4);

// =============================================================
// EXTRA: Prueba de validaciones en sala vacía
// =============================================================
console.log(`\n${"═".repeat(50)}`);
console.log("  PRUEBA ADICIONAL: Validaciones de reserva");
console.log(`${"═".repeat(50)}\n`);

const salaVal = inicializarSala();
console.log("--- Intentar reservar fuera del rango (fila -1, columna 0) ---");
reservarAsiento(salaVal, -1, 0);

console.log("\n--- Intentar reservar fuera del rango (fila 0, columna 15) ---");
reservarAsiento(salaVal, 0, 15);

console.log("\n--- Reservar un asiento válido ---");
reservarAsiento(salaVal, 3, 4);

console.log("\n--- Intentar reservar el mismo asiento otra vez ---");
reservarAsiento(salaVal, 3, 4);

export {};

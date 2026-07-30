/**
 * Cinema Seat Manager - Sistema de Reserva de Asientos
 *
 * Representación de la sala como matriz bidimensional:
 *  - 8 filas (0-7) y 10 columnas (0-9)
 *  - 0 = asiento disponible (Libre)
 *  - 1 = asiento ocupado
 */

// Inicializa una matriz de 8 filas x 10 columnas con todos los asientos disponibles (0)
function inicializarSala(filas: number = 8, columnas: number = 10): number[][] {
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

// Muestra el estado actual de la sala en consola
// X = ocupado, L = libre. Incluye números de fila y columna.
function mostrarSala(sala: number[][]): void {
  const filas = sala.length;
  const columnas = sala[0].length;

  // Encabezado de columnas
  let encabezado = "     ";
  for (let c = 0; c < columnas; c++) {
    encabezado += `${c.toString().padStart(2)} `;
  }
  console.log(encabezado);
  console.log("     " + "---".repeat(columnas));

  // Filas
  for (let f = 0; f < filas; f++) {
    let linea = `Fila ${f.toString().padStart(2)}|`;
    for (let c = 0; c < columnas; c++) {
      linea += sala[f][c] === 1 ? "  X " : "  L ";
    }
    console.log(linea);
  }
}

// Reserva un asiento dada una fila y columna
// Retorna true si la reserva fue exitosa, false si falló
function reservarAsiento(sala: number[][], fila: number, columna: number): boolean {
  const filas = sala.length;
  const columnas = sala[0].length;

  // Validar que fila y columna estén dentro del rango
  if (fila < 0 || fila >= filas || columna < 0 || columna >= columnas) {
    console.log(`Error: La posición (fila ${fila}, columna ${columna}) está fuera de la sala.`);
    return false;
  }

  // Validar si el asiento ya está ocupado
  if (sala[fila][columna] === 1) {
    console.log(`Error: El asiento en fila ${fila}, columna ${columna} ya está ocupado.`);
    return false;
  }

  // Reservar el asiento
  sala[fila][columna] = 1;
  console.log(`Éxito: Asiento en fila ${fila}, columna ${columna} reservado correctamente.`);
  return true;
}

// Cuenta y devuelve cuántos asientos están ocupados y disponibles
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

// Busca dos asientos libres contiguos horizontalmente en la misma fila
// Retorna { fila, columna1, columna2 } si encuentra, o null si no hay
function buscarContiguos(sala: number[][]): { fila: number; columna1: number; columna2: number } | null {
  const filas = sala.length;
  const columnas = sala[0].length;

  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas - 1; c++) {
      if (sala[f][c] === 0 && sala[f][c + 1] === 0) {
        return { fila: f, columna1: c, columna2: c + 1 };
      }
    }
  }
  return null;
}

// ─────────────────────────────────────────────
// Demostración del sistema
// ─────────────────────────────────────────────

// 1. Crear la sala
const sala = inicializarSala();
console.log("=== SALA DE CINE INICIAL ===\n");
mostrarSala(sala);

// 2. Mostrar conteo inicial
let conteo = contarAsientos(sala);
console.log(`\nAsientos ocupados: ${conteo.ocupados}`);
console.log(`Asientos disponibles: ${conteo.disponibles}`);

// 3. Reservar algunos asientos
console.log("\n--- Realizando reservas ---");
reservarAsiento(sala, 0, 0); // éxito
reservarAsiento(sala, 2, 5); // éxito
reservarAsiento(sala, 4, 3); // éxito
reservarAsiento(sala, 7, 9); // éxito

// 4. Intentar reservar el mismo asiento (debe fallar)
console.log("\n--- Intentando reservar asiento ya ocupado ---");
reservarAsiento(sala, 0, 0);

// 5. Intentar reservar fuera del rango
console.log("\n--- Intentando reservar fuera de rango ---");
reservarAsiento(sala, 10, 5);

// 6. Mostrar estado final
console.log("\n=== SALA DE CINE DESPUÉS DE RESERVAS ===\n");
mostrarSala(sala);

// 7. Conteo final
conteo = contarAsientos(sala);
console.log(`\nAsientos ocupados: ${conteo.ocupados}`);
console.log(`Asientos disponibles: ${conteo.disponibles}`);

// 8. Buscar asientos contiguos disponibles
console.log("\n--- Buscando dos asientos contiguos libres ---");
const contiguos = buscarContiguos(sala);
if (contiguos) {
  console.log(`Encontrados: fila ${contiguos.fila}, columnas ${contiguos.columna1} y ${contiguos.columna2}`);
  // Reservar los contiguos encontrados
  console.log("\n--- Reservando los asientos contiguos ---");
  reservarAsiento(sala, contiguos.fila, contiguos.columna1);
  reservarAsiento(sala, contiguos.fila, contiguos.columna2);
} else {
  console.log("No hay dos asientos contiguos libres en toda la sala.");
}

// 9. Volver a buscar contiguos después de reservar
console.log("\n--- Buscando otro par de contiguos ---");
const contiguos2 = buscarContiguos(sala);
if (contiguos2) {
  console.log(`Encontrados: fila ${contiguos2.fila}, columnas ${contiguos2.columna1} y ${contiguos2.columna2}`);
}

// 10. Mostrar estado final después de contiguos
console.log("\n=== SALA DE CINE DESPUÉS DE RESERVAR CONTIGUOS ===\n");
mostrarSala(sala);

conteo = contarAsientos(sala);
console.log(`\nAsientos ocupados: ${conteo.ocupados}`);
console.log(`Asientos disponibles: ${conteo.disponibles}`);

export {};

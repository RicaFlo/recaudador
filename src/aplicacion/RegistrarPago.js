/**
 * Caso de Uso: RegistrarPago
 * Lógica para registrar un abono a un deudor.
 */
export class RegistrarPago {
  // Inyectamos las dependencias (Principio D de SOLID)
  constructor(repositorioDeudores) {
    this.repositorioDeudores = repositorioDeudores;
  }

  async ejecutar(deudorId, montoAbono) {
    if (montoAbono <= 0) {
      throw new Error('El monto del abono debe ser mayor a cero.');
    }

    // 1. Buscar el deudor en la base de datos
    const deudor = await this.repositorioDeudores.obtenerPorId(deudorId);
    if (!deudor) {
      throw new Error('Deudor no encontrado.');
    }

    // 2. Regla de negocio: El abono no puede superar la deuda
    if (montoAbono > deudor.saldoPendiente) {
      throw new Error('El abono no puede ser mayor al saldo pendiente.');
    }

    // 3. Calcular nuevo saldo
    const nuevoSaldo = deudor.saldoPendiente - montoAbono;

    // 4. Actualizar en la base de datos
    await this.repositorioDeudores.actualizarSaldo(deudorId, nuevoSaldo);

    return {
      mensaje: 'Pago registrado',
      nuevoSaldo: nuevoSaldo
    };
  }
}
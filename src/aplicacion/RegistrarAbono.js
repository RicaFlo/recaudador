/**
 * Caso de Uso: Registrar un abono a un deudor.
 */
export class RegistrarAbono {
  constructor(repositorioDeudores) {
    this.repositorioDeudores = repositorioDeudores;
  }

  async ejecutar(deudorId, montoAbono) {
    if (montoAbono <= 0) {
      throw new Error('El monto del abono debe ser mayor a cero.');
    }

    const deudor = await this.repositorioDeudores.obtenerPorId(deudorId);
    if (!deudor) {
      throw new Error('Deudor no encontrado.');
    }

    if (montoAbono > deudor.saldo_pendiente) {
      throw new Error('El abono no puede ser mayor al saldo pendiente.');
    }

    const nuevoSaldo = deudor.saldo_pendiente - montoAbono;
    await this.repositorioDeudores.actualizarSaldo(deudorId, nuevoSaldo);

    return {
      mensaje: 'Abono registrado exitosamente',
      nuevoSaldo: nuevoSaldo
    };
  }
}
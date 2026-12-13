import { RepositorioHistorial } from '../infraestructura/repositorioHistorial';

export class RegistrarAbono {
  constructor(repositorioDeudores, repositorioHistorial) {
    this.repositorioDeudores = repositorioDeudores;
    this.repositorioHistorial = repositorioHistorial;
  }

  async ejecutar(deudorId, montoAbono, gestorId) {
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

    await this.repositorioHistorial.registrar({
      deudor_id: deudorId,
      gestor_id: gestorId,
      tipo_gestion: 'abono',
      detalle: `Se registró un abono de L. ${montoAbono.toLocaleString()}. Nuevo saldo: L. ${nuevoSaldo.toLocaleString()}`
    });

    return {
      mensaje: 'Abono registrado exitosamente',
      nuevoSaldo: nuevoSaldo
    };
  }
}
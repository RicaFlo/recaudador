const tasa_mora = 0.05; 

export class Deudor {
  constructor({ 
    id,
    empresaId,
    gestorId,
    identificacion,
    nombreCompleto,
    telefono,
    correo,
    numeroFactura,
    montoOriginal,
    saldoPendiente,
    fechaVencimiento,
    estado = 'pendiente'
  }) {
    this.id = id;
    this.empresaId = empresaId;
    this.identificacion = identificacion;
    this.nombreCompleto = nombreCompleto;
    this.telefono = telefono;
    this.correo = correo;
    this.numeroFactura = numeroFactura;
    this.montoOriginal = montoOriginal;
    this.saldoPendiente = saldoPendiente;
    this.fechaVencimiento = new Date(fechaVencimiento);
    this.estado = estado;
  }

  estaEnMora() {
    const hoy = new Date();
    return this.fechaVencimiento < hoy && this.saldoPendiente > 0;
  }

  calcularMora(tasa = tasa_mora) {
    const tieneDeudaVencida = this.estaEnMora();
    
    if (tieneDeudaVencida) {
      return this.saldoPendiente * tasa;
    }
    return 0;
  }

  esValido() {
    const errores = [];

    if (!this.identificacion || this.identificacion.trim() === '') {
      errores.push('La identificación del deudor es obligatoria.');
    }
    if (!this.nombreCompleto || this.nombreCompleto.trim() === '') {
      errores.push('El nombre completo es obligatorio.');
    }
    if (this.saldoPendiente < 0) {
      errores.push('El saldo pendiente no puede ser negativo.');
    }

    return {
      esValido: errores.length === 0,
      errores
    };
  }

  aObjetoPlano() {
    return {
      empresa_id: this.empresaId,
      gestor_id: this.gestorId,
      identificacion: this.identificacion,
      nombre_completo: this.nombreCompleto,
      telefono: this.telefono,
      correo: this.correo,
      numero_factura: this.numeroFactura,
      monto_original: this.montoOriginal,
      saldo_pendiente: this.saldoPendiente,
      fecha_vencimiento: this.fechaVencimiento.toISOString().split('T')[0],
      estado: this.estado
    };
  }
}
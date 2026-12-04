export class Deudor {
  constructor({ 
    id,
    empresaId,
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

  // Regla de negocio: Calcular si el deudor está en mora
  estaEnMora() {
    const hoy = new Date();
    return this.fechaVencimiento < hoy && this.saldoPendiente > 0;
  }

  // Regla de negocio: Calcular la mora (ej. 2% sobre saldo)
  calcularMora(tasa = 0.02) {
    if (!this.estaEnMora()) return 0;
    return this.saldoPendiente * tasa;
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
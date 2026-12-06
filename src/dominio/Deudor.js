const TASA_MORA = 0.02; 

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
    estado = 'pendiente',
    juzgado,
    expediente,
    juez,
    exhortoNumero,
    cuantia,
    fechaPresentacion,
    ultimaGestion,
    accionRealizada
  }) {
    this.id = id;
    this.empresaId = empresaId;
    this.gestorId = gestorId;
    
    this.identificacion = identificacion;
    this.nombreCompleto = nombreCompleto;
    this.telefono = telefono;
    this.correo = correo;
    
    this.numeroFactura = numeroFactura;
    this.montoOriginal = montoOriginal;
    this.saldoPendiente = saldoPendiente;
    this.fechaVencimiento = new Date(fechaVencimiento);
    this.estado = estado;
    
    this.juzgado = juzgado;
    this.expediente = expediente;
    this.juez = juez;
    this.exhortoNumero = exhortoNumero;
    this.cuantia = cuantia;
    this.fechaPresentacion = fechaPresentacion ? new Date(fechaPresentacion) : null;
    this.ultimaGestion = ultimaGestion;
    this.accionRealizada = accionRealizada;
  }

  estaEnMora() {
    const hoy = new Date();
    return this.fechaVencimiento < hoy && this.saldoPendiente > 0;
  }

  calcularMora(tasa = TASA_MORA) {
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
      estado: this.estado,
      juzgado: this.juzgado,
      expediente: this.expediente,
      juez: this.juez,
      exhorto_numero: this.exhortoNumero,
      cuantia: this.cuantia,
      fecha_presentacion: this.fechaPresentacion ? this.fechaPresentacion.toISOString().split('T')[0] : null,
      ultima_gestion: this.ultimaGestion,
      accion_realizada: this.accionRealizada
    };
  }
  
/*Mapeo de columnas del Excel*/
  static desdeCSV(fila, empresaId, gestorId) {
    return new Deudor({
      empresaId: empresaId,
      gestorId: gestorId,
      identificacion: fila['CODIGO'] || fila['identificacion'] || '',
      nombreCompleto: fila['NOMBRE'] || fila['nombreCompleto'] || '',
      numeroFactura: fila['Expediente'] || fila['numeroFactura'] || '',
      montoOriginal: parseFloat(fila['Cuantia']) || 0,
      saldoPendiente: parseFloat(fila['Cuantia']) || 0,
      fechaVencimiento: fila['Presentada'] || new Date().toISOString(),
      juzgado: fila['Juzgado'] || '',
      expediente: fila['Expediente'] || '',
      juez: fila['Juez'] || '',
      exhortoNumero: fila['Exhorto Numero.'] || '',
      cuantia: parseFloat(fila['Cuantia']) || 0,
      fechaPresentacion: fila['Presentada'] || null,
      ultimaGestion: fila['Status Corelativo por fechas'] || '',
      accionRealizada: fila['ACCION'] || fila['Accion'] || '',
      estado: 'pendiente'
    });
  }

}
export class Empresa {
  constructor({ 
    id,
    razonSocial, 
    rtn, 
    contactoNombre, 
    contactoTelefono, 
    contactoEmail, 
    comisionAcordada 
  }) {
    this.id = id;
    this.razonSocial = razonSocial;
    this.rtn = rtn;
    this.contactoNombre = contactoNombre;
    this.contactoTelefono = contactoTelefono;
    this.contactoEmail = contactoEmail;
    this.comisionAcordada = comisionAcordada;
  }

  // Regla de negocio: validacion de que los datos mínimos existan
  esValida() {
    const errores = [];
    
    if (!this.razonSocial || this.razonSocial.trim() === '') {
      errores.push('La razón social es obligatoria.');
    }
    if (!this.rtn || this.rtn.trim() === '') {
      errores.push('El RTN es obligatorio.');
    }
    if (this.comisionAcordada < 0 || this.comisionAcordada > 100) {
      errores.push('La comisión debe estar entre 0 y 100.');
    }

    return {
      esValida: errores.length === 0,
      errores
    };
  }

  // Método para preparar los datos para Supabase
  aObjetoPlano() {
    return {
      razon_social: this.razonSocial,
      rtn: this.rtn,
      contacto_nombre: this.contactoNombre,
      contacto_telefono: this.contactoTelefono,
      contacto_email: this.contactoEmail,
      comision_acordada: this.comisionAcordada
    };
  }
}
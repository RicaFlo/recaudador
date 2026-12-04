export class Gestor {
  constructor({ id, nombre, correo, zonaAsignada, metaMensual }) {
    this.id = id;
    this.nombre = nombre;
    this.correo = correo;
    this.zonaAsignada = zonaAsignada;
    this.metaMensual = metaMensual;
  }

  esValido() {
    const errores = [];
    if (!this.nombre || this.nombre.trim() === '') errores.push('El nombre es obligatorio.');
    if (this.metaMensual < 0) errores.push('La meta no puede ser negativa.');
    return { esValido: errores.length === 0, errores };
  }

  aObjetoPlano() {
    return {
      nombre: this.nombre,
      correo: this.correo,
      zona_asignada: this.zonaAsignada,
      meta_mensual: this.metaMensual
    };
  }
}
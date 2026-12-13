import { supabase } from './ClienteSupabase';

export class RepositorioHistorial {
  
  /**
   * Registra una gestión (abono) en el historial.
   */
  async registrar(registro) {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .insert([registro])
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

  /**
   * Registra una gestión manual (llamada, visita, nota).
   */
  async registrarGestion(gestion) {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .insert([gestion])
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

  /**
   * Obtiene el historial de un gestor específico (para su Dashboard).
   * Incluye el nombre del deudor para mostrarlo en la tabla.
   */
  async obtenerPorGestor(gestorId) {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .select(`
        *,
        deudores (nombre_completo, identificacion, expediente)
      `)
      .eq('gestor_id', gestorId)
      .order('fecha', { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data;
  }

  /**
   * Obtiene el historial completo de un deudor (para la página de detalle).
   * Incluye el nombre del gestor que hizo la gestión.
   */
  async obtenerPorDeudor(deudorId) {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .select(`
        *,
        gestores (nombre)
      `)
      .eq('deudor_id', deudorId)
      .order('fecha', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  }

  /**
   * Obtiene todo el historial global (para el Panel de Administrador).
   * Incluye los datos del deudor (nombre, DNI, expediente) y del gestor
   * para que el buscador del Admin pueda filtrar por cualquiera de esos campos.
   */
  async obtenerTodoElHistorial() {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .select(`
        *,
        deudores (nombre_completo, identificacion, expediente),
        gestores (nombre)
      `)
      .order('fecha', { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return data;
  }
}
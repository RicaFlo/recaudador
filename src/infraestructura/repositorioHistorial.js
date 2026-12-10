import { supabase } from './ClienteSupabase';

export class RepositorioHistorial {
  async registrar(registro) {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .insert([registro])
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

  async obtenerPorGestor(gestorId) {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .select(`
        *,
        deudores (nombre_completo)
      `)
      .eq('gestor_id', gestorId)
      .order('fecha', { ascending: false })
      .limit(20);
    if (error) throw new Error(error.message);
    return data;
  }

  async obtenerTodoElHistorial() {
    const { data, error } = await supabase
      .from('historial_gestiones')
      .select(`
        *,
        deudores (nombre_completo),
        gestores (nombre)
      `)
      .order('fecha', { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data;
  }
}
import { supabase } from './ClienteSupabase';

export class RepositorioGestores {
  async crear(gestor) {
    const { data, error } = await supabase
      .from('gestores')
      .insert([gestor.aObjetoPlano()])
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

  async obtenerTodos() {
    const { data, error } = await supabase
      .from('gestores')
      .select('*')
      .order('nombre', { ascending: true });
    if (error) throw new Error(error.message);
    return data;
  }
}
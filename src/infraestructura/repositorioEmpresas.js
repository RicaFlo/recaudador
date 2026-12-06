import { supabase } from './ClienteSupabase';

export class RepositorioEmpresas {
  async crear(empresa) {
    const { data, error } = await supabase
      .from('empresas')
      .insert([empresa.aObjetoPlano()])
      .select();
      
    if (error) throw new Error(error.message);
    return data[0];
  }

  async obtenerTodas() {
    const { data, error } = await supabase
      .from('empresas')
      .select('*')
      .order('razon_social', { ascending: true });
      
    if (error) throw new Error(error.message);
    return data;
  }
}
import { supabase } from './ClienteSupabase';

export class RepositorioAbonos {
  async registrar(abono) {
    const { data, error } = await supabase
      .from('abonos')
      .insert([abono])
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

  async obtenerPorDeudor(deudorId) {
    const { data, error } = await supabase
      .from('abonos')
      .select('*')
      .eq('deudor_id', deudorId)
      .order('fecha_pago', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  }
}
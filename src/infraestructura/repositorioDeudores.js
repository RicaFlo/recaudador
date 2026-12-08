import { supabase } from './ClienteSupabase';

export class RepositorioDeudores {
  async crear(deudor) {
    const { data, error } = await supabase
      .from('deudores')
      .insert([deudor.aObjetoPlano()])
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

  async obtenerPorEmpresa(empresaId) {
    const { data, error } = await supabase
      .from('deudores')
      .select('*')
      .eq('empresa_id', empresaId)
      .order('fecha_vencimiento', { ascending: true });
    if (error) throw new Error(error.message);
    return data;
  }
  async obtenerPorId(id) {
    const { data, error } = await supabase
      .from('deudores')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async actualizarSaldo(id, nuevoSaldo) {
    const { data, error } = await supabase
      .from('deudores')
      .update({ saldo_pendiente: nuevoSaldo })
      .eq('id', id)
      .select();
    if (error) throw new Error(error.message);
    return data[0];
  }

    async crearMasivo(listaDeudores) {
    const datos = listaDeudores.map(deudor => deudor.aObjetoPlano());
    
    const { error } = await supabase
      .from('deudores')
      .insert(datos);
      
    if (error) throw new Error(error.message);
    return true;
  }

    async obtenerPorGestor(gestorId) {
    const { data, error } = await supabase
      .from('deudores')
      .select('*')
      .eq('gestor_id', gestorId)
      .order('fecha_vencimiento', { ascending: true })
      .limit(50);
    if (error) throw new Error(error.message);
    return data;
  }

    async obtenerTodosParaMetricas() {
    const { data, error } = await supabase
      .from('deudores')
      .select('*');
    if (error) throw new Error(error.message);
    return data;
  }
}
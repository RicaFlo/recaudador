import { useState, useEffect } from 'react';
import { RepositorioGestores } from '../../infraestructura/repositorioGestores';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';
import { RegistrarAbono } from '../../aplicacion/RegistrarAbono';
import { RepositorioAbonos } from '../../infraestructura/repositorioAbonos';
import { RepositorioHistorial } from '../../infraestructura/repositorioHistorial';
import { supabase } from '../../infraestructura/ClienteSupabase';
import { useNavigate } from 'react-router-dom';

const repoGestores = new RepositorioGestores();
const repoDeudores = new RepositorioDeudores();
const repoAbonos = new RepositorioAbonos();
const repoHistorial = new RepositorioHistorial();

export function PaginaDashboard() {
  const navigate = useNavigate();
  const [gestorSeleccionado, setGestorSeleccionado] = useState('');
  const [gestores, setGestores] = useState([]);
  const [deudores, setDeudores] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [esAdmin, setEsAdmin] = useState(false);
  const [cargandoRol, setCargandoRol] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  // Estados para el modal de abonos
  const [deudorSeleccionado, setDeudorSeleccionado] = useState(null);
  const [montoAbono, setMontoAbono] = useState('');
  const [procesando, setProcesando] = useState(false);

  // 1. Verificar el rol del usuario logueado
  useEffect(() => {
    const verificarRol = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data: perfil } = await supabase
            .from('perfiles')
            .select('rol')
            .eq('id', user.id)
            .single();

          if (perfil?.rol === 'admin') {
            setEsAdmin(true);
            const lista = await repoGestores.obtenerTodos();
            setGestores(lista || []);
          } else {
            setEsAdmin(false);
            const { data: gestor } = await supabase
              .from('gestores')
              .select('id')
              .eq('auth_id', user.id)
              .maybeSingle();
            
            if (gestor) setGestorSeleccionado(gestor.id);
          }
        }
      } catch (error) {
        console.error("Error verificando rol:", error);
      } finally {
        setCargandoRol(false);
      }
    };
    verificarRol();
  }, []);

  // 2. Cargar deudores e historial
  useEffect(() => {
    const cargarDatosGestor = async () => {
      if (gestorSeleccionado) {
        const [listaDeudores, listaHistorial] = await Promise.all([
          repoDeudores.obtenerPorGestor(gestorSeleccionado),
          repoHistorial.obtenerPorGestor(gestorSeleccionado)
        ]);
        setDeudores(listaDeudores || []);
        setHistorial(listaHistorial || []);
      } else {
        setDeudores([]);
        setHistorial([]);
      }
    };
    cargarDatosGestor();
  }, [gestorSeleccionado]);

  const manejarAbono = async (e) => {
    e.preventDefault();
    setProcesando(true);
    try {
      await repoAbonos.registrar({
        deudor_id: deudorSeleccionado.id,
        monto: parseFloat(montoAbono),
        gestor_id: gestorSeleccionado
      });

      const casoUso = new RegistrarAbono(repoDeudores, repoHistorial);
      await casoUso.ejecutar(deudorSeleccionado.id, parseFloat(montoAbono), gestorSeleccionado);
      
      alert('Abono registrado con éxito');
      setDeudorSeleccionado(null);
      setMontoAbono('');
      
      const listaDeudoresActualizada = await repoDeudores.obtenerPorGestor(gestorSeleccionado);
      setDeudores(listaDeudoresActualizada || []);
      
      const historialActualizado = await repoHistorial.obtenerPorGestor(gestorSeleccionado);
      setHistorial(historialActualizado || []);
    } catch (error) {
      alert(error.message);
    } finally {
      setProcesando(false);
    }
  };

  // --- CÁLCULOS DE MÉTRICAS ---
  const totalCobrado = deudores.reduce((acc, d) => {
    const original = Number(d.monto_original) || 0;
    const pendiente = Number(d.saldo_pendiente) || 0;
    const pagado = original - pendiente;
    return acc + (pagado > 0 ? pagado : 0);
  }, 0);

  const pendientes = deudores.filter(d => Number(d.saldo_pendiente) > 0).length;

  // --- FILTRO DE BÚSQUEDA (Deudores) ---
  const deudoresFiltrados = deudores.filter(d => {
    if (!busqueda) return true;
    const termino = busqueda.toLowerCase();
    const nombre = d.nombre_completo?.toLowerCase() || '';
    const identificacion = d.identificacion?.toLowerCase() || '';
    const expediente = d.expediente?.toLowerCase() || '';
    
    return nombre.includes(termino) || identificacion.includes(termino) || expediente.includes(termino);
  });

  // --- FILTRO DE BÚSQUEDA (Historial) ---
  // Ahora el historial también se filtra usando el mismo término de búsqueda
  const historialFiltrado = historial.filter(h => {
    if (!busqueda) return true;
    const termino = busqueda.toLowerCase();
    const nombre = h.deudores?.nombre_completo?.toLowerCase() || '';
    const identificacion = h.deudores?.identificacion?.toLowerCase() || '';
    const expediente = h.deudores?.expediente?.toLowerCase() || '';
    
    return nombre.includes(termino) || identificacion.includes(termino) || expediente.includes(termino);
  });

  const estiloInput = { width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc' };

  if (cargandoRol) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando dashboard...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Dashboard del Gestor</h2>
      
      {/* SELECTOR DE GESTOR (Solo Admin) */}
      {esAdmin && (
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '15px', color: 'var(--color-secundario)' }}>Seleccionar Gestor (Vista Admin)</h3>
          <select value={gestorSeleccionado} onChange={(e) => setGestorSeleccionado(e.target.value)} style={estiloInput}>
            <option value="">Seleccione un Gestor</option>
            {gestores.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>
        </div>
      )}

      {gestorSeleccionado ? (
        <div>
          {/* Tarjetas de Métricas */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', borderLeft: '5px solid var(--color-secundario)', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
              <h4 style={{ color: '#666' }}>Total Cobrado</h4>
              <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-secundario)' }}>L. {totalCobrado.toLocaleString()}</p>
            </div>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', borderLeft: '5px solid var(--color-alerta)', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
              <h4 style={{ color: '#666' }}>Deudores Pendientes</h4>
              <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-alerta)' }}>{pendientes}</p>
            </div>
          </div>

          {/* BARRA DE BÚSQUEDA (Afecta a las dos tablas) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0 }}>Cartera Asignada ({deudoresFiltrados.length} deudores)</h3>
            <input 
              type="text" 
              placeholder="🔍 Buscar por Nombre, DNI o Expediente..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', width: '300px', fontSize: '0.9rem' }}
            />
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', marginBottom: '40px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left' }}>Deudor</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Identificación</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Saldo Pendiente</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Vencimiento</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {deudoresFiltrados.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No se encontraron deudores con ese filtro.</td></tr>
              ) : (
                deudoresFiltrados.map(d => (
                  <tr key={d.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{d.nombre_completo}</td>
                    <td style={{ padding: '12px' }}>{d.identificacion}</td>
                    <td style={{ padding: '12px' }}>L. {Number(d.saldo_pendiente).toLocaleString()}</td>
                    <td style={{ padding: '12px' }}>{d.fecha_vencimiento}</td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                      <button onClick={() => navigate(`/deudor/${d.id}`)} style={{ backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        Ver Expediente
                      </button>
                      <button onClick={() => setDeudorSeleccionado(d)} style={{ backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        Abonar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* HISTORIAL PERSONAL (Filtrado por la misma búsqueda) */}
          <h3 style={{ marginBottom: '15px' }}>Mi Historial de Gestiones Recientes</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left' }}>Fecha</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Deudor</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {historialFiltrado.length === 0 ? (
                <tr><td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No se encontraron gestiones para esa búsqueda.</td></tr>
              ) : (
                historialFiltrado.map(h => (
                  <tr key={h.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{new Date(h.fecha).toLocaleDateString()} {new Date(h.fecha).toLocaleTimeString()}</td>
                    <td style={{ padding: '12px' }}>{h.deudores?.nombre_completo || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{h.detalle}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        esAdmin && <p style={{ color: 'var(--color-peligro)' }}>* Selecciona un gestor para ver su cartera.</p>
      )}

      {/* MODAL DE ABONOS */}
      {deudorSeleccionado && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '400px' }}>
            <h3 style={{ marginBottom: '15px' }}>Registrar Abono</h3>
            <p><strong>Deudor:</strong> {deudorSeleccionado.nombre_completo}</p>
            <p><strong>Saldo Actual:</strong> L. {Number(deudorSeleccionado.saldo_pendiente).toLocaleString()}</p>
            
            <form onSubmit={manejarAbono}>
              <input 
                type="number" 
                placeholder="Monto del Abono (L)" 
                value={montoAbono} 
                onChange={(e) => setMontoAbono(e.target.value)} 
                required 
                style={estiloInput} 
              />
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" disabled={procesando} style={{ flex: 1, backgroundColor: 'var(--color-secundario)', color: 'white', padding: '10px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  {procesando ? 'Procesando...' : 'Confirmar Abono'}
                </button>
                <button type="button" onClick={() => setDeudorSeleccionado(null)} style={{ flex: 1, backgroundColor: '#ccc', color: '#333', padding: '10px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
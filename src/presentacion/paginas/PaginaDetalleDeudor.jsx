import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';
import { RepositorioHistorial } from '../../infraestructura/repositorioHistorial';
import { supabase } from '../../infraestructura/ClienteSupabase';

const repoDeudores = new RepositorioDeudores();
const repoHistorial = new RepositorioHistorial();

export function PaginaDetalleDeudor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deudor, setDeudor] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  
  // Estados para el formulario de gestión
  const [tipoAccion, setTipoAccion] = useState('llamada');
  const [notas, setNotas] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState(null);

  const cargarDatos = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUsuarioActual(user);

      const dataDeudor = await repoDeudores.obtenerPorId(id);
      setDeudor(dataDeudor);
      
      const dataHistorial = await repoHistorial.obtenerPorDeudor(id);
      setHistorial(dataHistorial || []);
    } catch (error) {
      console.error("Error cargando detalle:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const manejarRegistroGestion = async (e) => {
    e.preventDefault();
    if (!notas.trim()) return;
    
    setGuardando(true);
    try {
      // 1. Buscamos el ID del gestor (si el usuario logueado es gestor)
      const { data: gestor } = await supabase
        .from('gestores')
        .select('id')
        .eq('auth_id', usuarioActual.id)
        .maybeSingle();

      const gestorId = gestor ? gestor.id : null;

      // 2. Guardamos la gestión
      await repoHistorial.registrarGestion({
        deudor_id: id,
        gestor_id: gestorId,
        tipo_gestion: tipoAccion,
        detalle: notas
      });

      setNotas('');
      await cargarDatos(); // Recargamos el historial
      alert('Gestión registrada exitosamente');
    } catch (error) {
      alert('Error al guardar gestión: ' + error.message);
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando expediente...</div>;
  if (!deudor) return <div style={{ padding: '40px', textAlign: 'center', color: 'red' }}>Deudor no encontrado.</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px', padding: '8px 15px', backgroundColor: '#eee', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
        ← Volver
      </button>

      {/* FICHA DEL DEUDOR */}
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--color-primario)', marginBottom: '20px' }}>Expediente: {deudor.nombre_completo}</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <p><strong>Identificación:</strong> {deudor.identificacion}</p>
            <p><strong>Teléfono:</strong> {deudor.telefono || 'No registrado'}</p>
            <p><strong>Correo:</strong> {deudor.correo || 'No registrado'}</p>
            <p><strong>Juzgado:</strong> {deudor.juzgado || 'N/A'}</p>
          </div>
          <div>
            <p><strong>Saldo Pendiente:</strong> <span style={{ color: 'var(--color-peligro)', fontWeight: 'bold', fontSize: '1.2rem' }}>L. {Number(deudor.saldo_pendiente).toLocaleString()}</span></p>
            <p><strong>Monto Original:</strong> L. {Number(deudor.monto_original).toLocaleString()}</p>
            <p><strong>Fecha Vencimiento:</strong> {deudor.fecha_vencimiento}</p>
          </div>
        </div>
      </div>

      {/* FORMULARIO PARA REGISTRAR GESTIÓN */}
      <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px', color: 'var(--color-secundario)' }}>Registrar Nueva Gestión</h3>
        <form onSubmit={manejarRegistroGestion} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <select value={tipoAccion} onChange={(e) => setTipoAccion(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', flex: 1 }}>
              <option value="llamada">📞 Llamada Telefónica</option>
              <option value="mensaje">💬 Mensaje / WhatsApp</option>
              <option value="visita">🚶 Visita Presencial</option>
              <option value="nota">📝 Nota Interna</option>
            </select>
          </div>
          <textarea 
            placeholder="Detalle de la gestión realizada (ej. Se le llamó y prometió pagar el viernes...)" 
            value={notas} 
            onChange={(e) => setNotas(e.target.value)}
            rows="3"
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontFamily: 'inherit', resize: 'vertical' }}
            required
          />
          <button type="submit" disabled={guardando} style={{ alignSelf: 'flex-start', padding: '10px 20px', backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            {guardando ? 'Guardando...' : 'Registrar Gestión'}
          </button>
        </form>
      </div>

      {/* HISTORIAL DE GESTIONES */}
      <h3 style={{ marginBottom: '15px' }}>Bitácora de Gestiones</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {historial.length === 0 ? (
          <p style={{ color: '#777', fontStyle: 'italic' }}>No hay gestiones registradas aún.</p>
        ) : (
          historial.map(h => (
            <div key={h.id} style={{ backgroundColor: 'white', padding: '15px', borderRadius: '8px', borderLeft: '4px solid var(--color-primario)', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ fontWeight: 'bold', textTransform: 'capitalize', color: 'var(--color-secundario)' }}>
                  {h.tipo_gestion === 'abono' ? '💰 Abono' : h.tipo_gestion}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#777' }}>
                  {new Date(h.fecha).toLocaleDateString()} {new Date(h.fecha).toLocaleTimeString()}
                </span>
              </div>
              <p style={{ margin: '5px 0' }}>{h.detalle}</p>
              {h.gestores && <p style={{ fontSize: '0.8rem', color: '#999', margin: 0 }}>Registrado por: {h.gestores.nombre}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
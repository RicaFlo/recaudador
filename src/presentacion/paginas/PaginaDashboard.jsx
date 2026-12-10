import { useState, useEffect } from 'react';
import { RepositorioGestores } from '../../infraestructura/repositorioGestores';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';
import { RegistrarAbono } from '../../aplicacion/RegistrarAbono';
import { RepositorioAbonos } from '../../infraestructura/repositorioAbonos';
import { RepositorioHistorial } from '../../infraestructura/repositorioHistorial';

const repoGestores = new RepositorioGestores();
const repoDeudores = new RepositorioDeudores();
const repoAbonos = new RepositorioAbonos();
const repoHistorial = new RepositorioHistorial();

export function PaginaDashboard() {
  const [gestorSeleccionado, setGestorSeleccionado] = useState('');
  const [gestores, setGestores] = useState([]);
  const [deudores, setDeudores] = useState([]);
  
  // Estados para el modal de abonos
  const [deudorSeleccionado, setDeudorSeleccionado] = useState(null);
  const [montoAbono, setMontoAbono] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    repoGestores.obtenerTodos().then(setGestores);
  }, []);

  useEffect(() => {
    if (gestorSeleccionado) {
      repoDeudores.obtenerPorGestor(gestorSeleccionado).then(setDeudores);
    } else {
      setDeudores([]);
    }
  }, [gestorSeleccionado]);

  const manejarAbono = async (e) => {
    e.preventDefault();
    setProcesando(true);
    try {
      // Guardamos el abono en el nuevo repositorio
      await repoAbonos.registrar({
        deudor_id: deudorSeleccionado.id,
        monto: parseFloat(montoAbono),
        gestor_id: gestorSeleccionado
      });

      // Ejecutamos el caso de uso que resta el saldo
      const casoUso = new RegistrarAbono(repoDeudores, repoHistorial);
      await casoUso.ejecutar(deudorSeleccionado.id, parseFloat(montoAbono), gestorSeleccionado);
      
      alert('Abono registrado con éxito');
      setDeudorSeleccionado(null);
      setMontoAbono('');
      
      // Recargar la lista de deudores
      repoDeudores.obtenerPorGestor(gestorSeleccionado).then(setDeudores);
    } catch (error) {
      alert(error.message);
    } finally {
      setProcesando(false);
    }
  };

  const estiloInput = { width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc' };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Dashboard del Gestor</h2>
      
      <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px', color: 'var(--color-secundario)' }}>Selecciona tu Perfil</h3>
        <select value={gestorSeleccionado} onChange={(e) => setGestorSeleccionado(e.target.value)} style={estiloInput}>
          <option value="">Seleccione un Gestor</option>
          {gestores.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
        </select>
      </div>

      {gestorSeleccionado ? (
        <div>
          <h3>Mi Cartera Asignada ({deudores.length} deudores)</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
            <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
              <tr>
                <th style={{ padding: '10px', textAlign: 'left' }}>Deudor</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Saldo Pendiente</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Vencimiento</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {deudores.map(d => (
                <tr key={d.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{d.nombre_completo}</td>
                  <td style={{ padding: '10px' }}>L. {d.saldo_pendiente}</td>
                  <td style={{ padding: '10px' }}>{d.fecha_vencimiento}</td>
                  <td style={{ padding: '10px' }}>
                    <button onClick={() => setDeudorSeleccionado(d)} style={{ backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
                      Registrar Abono
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ color: 'var(--color-peligro)' }}>* Selecciona un gestor para ver su cartera.</p>
      )}

      {/* MODAL DE ABONOS (Se muestra si hay un deudor seleccionado) */}
      {deudorSeleccionado && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '400px' }}>
            <h3 style={{ marginBottom: '15px' }}>Registrar Abono</h3>
            <p><strong>Deudor:</strong> {deudorSeleccionado.nombre_completo}</p>
            <p><strong>Saldo Actual:</strong> L. {deudorSeleccionado.saldo_pendiente}</p>
            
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
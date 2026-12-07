import { useState, useEffect } from 'react';
import { RepositorioGestores } from '../../infraestructura/repositorioGestores';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';

const repoGestores = new RepositorioGestores();
const repoDeudores = new RepositorioDeudores();

export function PaginaDashboard() {
  const [gestorSeleccionado, setGestorSeleccionado] = useState('');
  const [gestores, setGestores] = useState([]);
  const [deudores, setDeudores] = useState([]);

  // Cargar la lista de gestores al inicio
  useEffect(() => {
    repoGestores.obtenerTodos().then(setGestores);
  }, []);

  // Cuando cambia el gestor seleccionado, cargar sus deudores
  useEffect(() => {
    if (gestorSeleccionado) {
      // Usamos el repositorio para obtener los deudores de ese gestor
      repoDeudores.obtenerPorGestor(gestorSeleccionado).then(setDeudores);
    } else {
      setDeudores([]);
    }
  }, [gestorSeleccionado]);

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Dashboard del Gestor</h2>
      
      <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px', color: 'var(--color-secundario)' }}>Selecciona tu Perfil</h3>
        <select 
          value={gestorSeleccionado} 
          onChange={(e) => setGestorSeleccionado(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
        >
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
                <th style={{ padding: '10px', textAlign: 'left' }}>Saldo</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Vencimiento</th>
              </tr>
            </thead>
            <tbody>
              {deudores.map(d => (
                <tr key={d.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{d.nombre_completo}</td>
                  <td style={{ padding: '10px' }}>L. {d.saldo_pendiente}</td>
                  <td style={{ padding: '10px' }}>{d.fecha_vencimiento}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ color: 'var(--color-peligro)' }}>* Selecciona un gestor para ver su cartera.</p>
      )}
    </div>
  );
}
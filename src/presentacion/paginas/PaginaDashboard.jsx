import { useState, useEffect } from 'react';

export function PaginaDashboard() {
  const [gestorSeleccionado, setGestorSeleccionado] = useState('');
  const [gestores, setGestores] = useState([]);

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
        </select>
      </div>

      {gestorSeleccionado ? (
        <div>
          <h3>Mi Cartera Asignada</h3>
          <p>Aquí aparecerán los deudores asignados a este gestor.</p>
        </div>
      ) : (
        <p style={{ color: 'var(--color-peligro)' }}>* Selecciona un gestor para ver su cartera.</p>
      )}
    </div>
  );
}
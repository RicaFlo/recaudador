import { useState, useEffect } from 'react';
import { RepositorioGestores } from '../../infraestructura/repositorioGestores';

const repoGestores = new RepositorioGestores();

export function PaginaGestores() {
  const [nombre, setNombre] = useState('');
  const [listaGestores, setListaGestores] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargarGestores = async () => {
    try {
      const datos = await repoGestores.obtenerTodos();
      setListaGestores(datos || []);
    } catch (error) {
      console.error("Error al cargar gestores:", error);
    }
  };

  useEffect(() => {
    cargarGestores();
  }, []);

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setCargando(true);
    try {
      // Creamos el objeto con los datos mínimos requeridos
      const nuevoGestor = {
        aObjetoPlano: () => ({
          nombre: nombre,
          correo: '', // Dejamos vacíos por ahora para hacerlo simple
          zona_asignada: '',
          meta_mensual: 0
        })
      };

      await repoGestores.crear(nuevoGestor);
      setNombre('');
      await cargarGestores();
      alert('Gestor guardado exitosamente');
    } catch (error) {
      alert('Error al guardar gestor: ' + error.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Gestión de Gestores</h2>
      
      <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px', maxWidth: '500px' }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--color-secundario)' }}>Registrar Nuevo Gestor</h3>
        
        <form onSubmit={manejarEnvio}>
          <input 
            type="text" 
            placeholder="Nombre del Gestor" 
            value={nombre} 
            onChange={(e) => setNombre(e.target.value)} 
            required 
            style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <button type="submit" disabled={cargando} style={{ backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            {cargando ? 'Guardando...' : 'Guardar Gestor'}
          </button>
        </form>
      </div>

      <h3>Gestores Registrados</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
          <tr>
            <th style={{ padding: '12px', textAlign: 'left' }}>Nombre</th>
          </tr>
        </thead>
        <tbody>
          {listaGestores.length === 0 ? (
            <tr><td style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No hay gestores registrados.</td></tr>
          ) : (
            listaGestores.map((g) => (
              <tr key={g.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{g.nombre}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
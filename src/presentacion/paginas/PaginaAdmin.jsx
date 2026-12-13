import { useState, useEffect } from 'react';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';
import { RepositorioGestores } from '../../infraestructura/repositorioGestores';
import { RepositorioHistorial } from '../../infraestructura/repositorioHistorial';

const repoDeudores = new RepositorioDeudores();
const repoGestores = new RepositorioGestores();
const repoHistorial = new RepositorioHistorial();

export function PaginaAdmin() {
  const [metricas, setMetricas] = useState({ totalDeudores: 0, saldoTotal: 0, enMora: 0 });
  const [rendimientoGestores, setRendimientoGestores] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    const cargarDatosGlobales = async () => {
      try {
        const todosLosDeudores = await repoDeudores.obtenerTodosParaMetricas();
        const todosLosGestores = await repoGestores.obtenerTodos();
        const todoElHistorial = await repoHistorial.obtenerTodoElHistorial();

        // 1. Calcular métricas globales
        const totalDeudores = todosLosDeudores.length;
        const saldoTotal = todosLosDeudores.reduce((sum, d) => sum + (Number(d.saldo_pendiente) || 0), 0);
        const enMora = todosLosDeudores.filter(d => 
          new Date(d.fecha_vencimiento) < new Date() && Number(d.saldo_pendiente) > 0
        ).length;
        
        setMetricas({ totalDeudores, saldoTotal, enMora });

        // 2. Calcular rendimiento por gestor
        const agrupado = {};
        todosLosGestores.forEach(g => {
          agrupado[g.id] = { nombre: g.nombre, deudores: 0, saldo: 0, totalCobrado: 0 };
        });

        todosLosDeudores.forEach(d => {
          if (agrupado[d.gestor_id]) {
            agrupado[d.gestor_id].deudores += 1;
            agrupado[d.gestor_id].saldo += Number(d.saldo_pendiente) || 0;
            
            const original = Number(d.monto_original) || 0;
            const pendiente = Number(d.saldo_pendiente) || 0;
            const pagado = original - pendiente;
            if (pagado > 0) {
              agrupado[d.gestor_id].totalCobrado += pagado;
            }
          }
        });

        setRendimientoGestores(Object.values(agrupado));
        setHistorial(todoElHistorial || []);

      } catch (error) {
        console.error("Error cargando datos globales:", error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatosGlobales();
  }, []);

  // --- FILTRO DE BÚSQUEDA ---
  const historialFiltrado = historial.filter(h => {
    if (!busqueda) return true;
    const termino = busqueda.toLowerCase();
    
    const nombre = h.deudores?.nombre_completo?.toLowerCase() || '';
    const identificacion = h.deudores?.identificacion?.toLowerCase() || '';
    const expediente = h.deudores?.expediente?.toLowerCase() || '';
    
    return nombre.includes(termino) || identificacion.includes(termino) || expediente.includes(termino);
  });

  if (cargando) return <div style={{ padding: '40px', textAlign: 'center' }}>Calculando métricas globales...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Panel de Control (Administrador)</h2>
      
      {/* Tarjetas de Métricas Globales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: '5px solid var(--color-primario)' }}>
          <h4 style={{ color: '#666', marginBottom: '10px' }}>Total Deudores</h4>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primario)' }}>{metricas.totalDeudores}</p>
        </div>

        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: '5px solid var(--color-alerta)' }}>
          <h4 style={{ color: '#666', marginBottom: '10px' }}>Saldo Total en Calle</h4>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-alerta)' }}>L. {metricas.saldoTotal.toLocaleString()}</p>
        </div>

        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: '5px solid var(--color-peligro)' }}>
          <h4 style={{ color: '#666', marginBottom: '10px' }}>En Mora (Vencidos)</h4>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-peligro)' }}>{metricas.enMora}</p>
        </div>
      </div>

      {/* Tabla de Rendimiento por Gestor */}
      <h3 style={{ marginBottom: '15px' }}>Rendimiento de Gestores</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', marginBottom: '40px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
          <tr>
            <th style={{ padding: '12px', textAlign: 'left' }}>Gestor</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Deudores Asignados</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Saldo Pendiente (Calle)</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Total Cobrado (Éxito)</th>
          </tr>
        </thead>
        <tbody>
          {rendimientoGestores.length === 0 ? (
            <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No hay datos de gestores aún.</td></tr>
          ) : (
            rendimientoGestores.map((g, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{g.nombre}</td>
                <td style={{ padding: '12px' }}>{g.deudores}</td>
                <td style={{ padding: '12px', color: 'var(--color-peligro)' }}>L. {g.saldo.toLocaleString()}</td>
                <td style={{ padding: '12px', color: 'green', fontWeight: 'bold' }}>L. {g.totalCobrado.toLocaleString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Bitácora Global con Buscador */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ margin: 0 }}>Bitácora Global de Gestiones</h3>
        <input 
          type="text" 
          placeholder="🔍 Buscar por Nombre, DNI o Expediente..." 
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', width: '300px', fontSize: '0.9rem' }}
        />
      </div>
      
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
          <tr>
            <th style={{ padding: '12px', textAlign: 'left' }}>Fecha</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Gestor</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Deudor</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Detalle</th>
          </tr>
        </thead>
        <tbody>
          {historialFiltrado.length === 0 ? (
            <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No se encontraron gestiones.</td></tr>
          ) : (
            historialFiltrado.map(h => (
              <tr key={h.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{new Date(h.fecha).toLocaleDateString()}</td>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{h.gestores?.nombre || 'N/A'}</td>
                <td style={{ padding: '12px' }}>{h.deudores?.nombre_completo || 'N/A'}</td>
                <td style={{ padding: '12px', color: 'var(--color-secundario)' }}>{h.detalle}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
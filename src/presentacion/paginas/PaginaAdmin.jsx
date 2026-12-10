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

  useEffect(() => {
    const calcularMetricas = async () => {
      try {
        const todos = await repoDeudores.obtenerTodosParaMetricas();
        const gestores = await repoGestores.obtenerTodos();
        
        // 1. Calcular métricas globales
        const totalDeudores = todos.length;
        const saldoTotal = todos.reduce((sum, d) => sum + (Number(d.saldo_pendiente) || 0), 0);
        const enMora = todos.filter(d => new Date(d.fecha_vencimiento) < new Date() && d.saldo_pendiente > 0).length;
        
        setMetricas({ totalDeudores, saldoTotal, enMora });

        // 2. Calcular rendimiento por gestor
        const agrupadoPorGestor = {};
        
        // Inicializar todos los gestores en 0
        gestores.forEach(g => {
          agrupadoPorGestor[g.id] = { nombre: g.nombre, deudores: 0, saldo: 0 };
        });

        // Sumar los datos de los deudores a su respectivo gestor
        todos.forEach(d => {
          if (agrupadoPorGestor[d.gestor_id]) {
            agrupadoPorGestor[d.gestor_id].deudores += 1;
            agrupadoPorGestor[d.gestor_id].saldo += Number(d.saldo_pendiente) || 0;
          }
        });

        // Convertir a array para la tabla
        setRendimientoGestores(Object.values(agrupadoPorGestor));

      } catch (error) {
        console.error("Error calculando métricas:", error);
      }
    };
    
    calcularMetricas();
    repoHistorial.obtenerTodoElHistorial().then(setHistorial);
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Panel de Control (Administrador)</h2>
      
      {/* Tarjetas de Métricas Globales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        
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
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
          <tr>
            <th style={{ padding: '12px', textAlign: 'left' }}>Gestor</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Deudores Asignados</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Saldo Gestionado</th>
          </tr>
        </thead>
        <tbody>
          {rendimientoGestores.length === 0 ? (
            <tr><td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No hay datos de gestores aún.</td></tr>
          ) : (
            rendimientoGestores.map((g, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{g.nombre}</td>
                <td style={{ padding: '12px' }}>{g.deudores}</td>
                <td style={{ padding: '12px' }}>L. {g.saldo.toLocaleString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div style={{ marginTop: '40px' }}>
        <h3 style={{ marginBottom: '15px' }}>Últimas Gestiones Realizadas</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
      <tr>
        <th style={{ padding: '12px', textAlign: 'left' }}>Fecha</th>
        <th style={{ padding: '12px', textAlign: 'left' }}>Gestor</th>
        <th style={{ padding: '12px', textAlign: 'left' }}>Deudor</th>
        <th style={{ padding: '12px', textAlign: 'left' }}>Detalle</th>
      </tr>
        </thead>
      <tbody>
      {historial.map(h => (
        <tr key={h.id} style={{ borderBottom: '1px solid #eee' }}>
          <td style={{ padding: '12px' }}>{new Date(h.fecha).toLocaleDateString()}</td>
          <td style={{ padding: '12px' }}>{h.gestores?.nombre || 'N/A'}</td>
          <td style={{ padding: '12px' }}>{h.deudores?.nombre_completo || 'N/A'}</td>
          <td style={{ padding: '12px', color: 'var(--color-secundario)' }}>{h.detalle}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </div>
  );
}
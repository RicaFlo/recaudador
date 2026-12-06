import { useState, useEffect } from 'react';
import { Deudor } from '../../dominio/Deudor';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';
import { RepositorioEmpresas } from '../../infraestructura/repositorioEmpresas';
import { RepositorioGestores } from '../../infraestructura/repositorioGestores';
import { CargaMasivaDeudores } from '../componentes/CargaMasivaDeudores';

// Instanciamos los repositorios fuera del componente para evitar recrearlos en cada render
const repoDeudores = new RepositorioDeudores();
const repoEmpresas = new RepositorioEmpresas();
const repoGestores = new RepositorioGestores();

export function PaginaDeudores() {
  // Estado del formulario de registro manual
  const [formulario, setFormulario] = useState({
    empresaId: '', gestorId: '', identificacion: '', nombreCompleto: '',
    telefono: '', correo: '', numeroFactura: '', montoOriginal: '',
    saldoPendiente: '', fechaVencimiento: '', juzgado: '', expediente: ''
  });

  // Estados para listas de datos
  const [deudores, setDeudores] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [gestores, setGestores] = useState([]);
  const [cargando, setCargando] = useState(false);

  /**
   * Carga los datos iniciales: empresas, gestores y la primera lista de deudores.
   * Se ejecuta una sola vez al montar el componente.
   */
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const listaEmpresas = await repoEmpresas.obtenerTodas();
        const listaGestores = await repoGestores.obtenerTodos();
        
        setEmpresas(listaEmpresas || []);
        setGestores(listaGestores || []);
        
        // Cargamos los deudores de la primera empresa por defecto (si existe)
        if (listaEmpresas && listaEmpresas.length > 0) {
          const listaDeudores = await repoDeudores.obtenerPorEmpresa(listaEmpresas[0].id);
          setDeudores(listaDeudores || []);
        }
      } catch (error) {
        console.error("Error cargando datos iniciales:", error);
      }
    };
    cargarDatos();
  }, []);

  /**
   * Actualiza el estado del formulario cuando el usuario escribe en un input.
   */
  const manejarCambio = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  /**
   * Procesa el guardado de un deudor manual.
   * Aplica las reglas de validación del dominio antes de persistir.
   */
  const manejarEnvio = async (e) => {
    e.preventDefault();
    setCargando(true);

      const crearGestorPrueba = async () => {
    try {
      const { RepositorioGestores } = await import('../../infraestructura/repositorioGestores');
      const repo = new RepositorioGestores();
      await repo.crear({
        aObjetoPlano: () => ({
          nombre: 'Gestor de Prueba',
          correo: 'gestor@prueba.com',
          zona_asignada: 'San Pedro Sula',
          meta_mensual: 10000
        })
      });
      alert('Gestor creado. Recargando...');
      window.location.reload();
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };
    
    try {
      // 1. Instanciamos la entidad de dominio
      const nuevoDeudor = new Deudor({
        ...formulario,
        montoOriginal: parseFloat(formulario.montoOriginal) || 0,
        saldoPendiente: parseFloat(formulario.saldoPendiente) || 0
      });

      // 2. Validamos las reglas de negocio
      const validacion = nuevoDeudor.esValido();
      if (!validacion.esValido) {
        alert("Errores:\n" + validacion.errores.join("\n"));
        setCargando(false);
        return;
      }

      // 3. Guardamos en infraestructura (Supabase)
      await repoDeudores.crear(nuevoDeudor);
      alert('Deudor guardado exitosamente');
      
      // 4. Refrescamos la tabla de deudores
      if (formulario.empresaId) {
        const actualizados = await repoDeudores.obtenerPorEmpresa(formulario.empresaId);
        setDeudores(actualizados);
      }
      
      // 5. Limpiamos el formulario
      setFormulario({
        empresaId: '', gestorId: '', identificacion: '', nombreCompleto: '',
        telefono: '', correo: '', numeroFactura: '', montoOriginal: '',
        saldoPendiente: '', fechaVencimiento: '', juzgado: '', expediente: ''
      });
    } catch (error) {
      alert('Error al guardar: ' + error.message);
    } finally {
      setCargando(false);
    }
  };

  // Estilos reutilizables para los campos del formulario
  const estiloInput = { 
    width: '100%', padding: '10px', marginBottom: '15px', 
    borderRadius: '6px', border: '1px solid #ccc', 
    fontFamily: 'var(--fuente-cuerpo)' 
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Gestión de Deudores</h2>
      
      {/* --- FORMULARIO DE REGISTRO MANUAL --- */}
      <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--color-secundario)' }}>Registrar Nuevo Deudor</h3>
        
        <form onSubmit={manejarEnvio} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          
          <select name="empresaId" value={formulario.empresaId} onChange={manejarCambio} style={estiloInput} required>
            <option value="">Seleccione Empresa</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razon_social}</option>)}
          </select>

          <select name="gestorId" value={formulario.gestorId} onChange={manejarCambio} style={estiloInput} required>
            <option value="">Seleccione Gestor</option>
            {gestores.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>

          <input type="text" name="identificacion" placeholder="Identificación (DNI)" value={formulario.identificacion} onChange={manejarCambio} style={estiloInput} required />
          <input type="text" name="nombreCompleto" placeholder="Nombre Completo" value={formulario.nombreCompleto} onChange={manejarCambio} style={estiloInput} required />
          <input type="text" name="telefono" placeholder="Teléfono" value={formulario.telefono} onChange={manejarCambio} style={estiloInput} />
          <input type="email" name="correo" placeholder="Correo" value={formulario.correo} onChange={manejarCambio} style={estiloInput} />
          <input type="text" name="numeroFactura" placeholder="Número de Factura" value={formulario.numeroFactura} onChange={manejarCambio} style={estiloInput} />
          <input type="date" name="fechaVencimiento" value={formulario.fechaVencimiento} onChange={manejarCambio} style={estiloInput} required />
          <input type="number" name="montoOriginal" placeholder="Monto Original (L)" value={formulario.montoOriginal} onChange={manejarCambio} style={estiloInput} />
          <input type="number" name="saldoPendiente" placeholder="Saldo Pendiente (L)" value={formulario.saldoPendiente} onChange={manejarCambio} style={estiloInput} />
          <input type="text" name="juzgado" placeholder="Juzgado (Opcional)" value={formulario.juzgado} onChange={manejarCambio} style={estiloInput} />
          <input type="text" name="expediente" placeholder="Expediente (Opcional)" value={formulario.expediente} onChange={manejarCambio} style={estiloInput} />

          <button type="submit" disabled={cargando} style={{ gridColumn: 'span 2', backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
            {cargando ? 'Guardando...' : 'Guardar Deudor'}
          </button>
        </form>
      </div>
    
      {/* --- COMPONENTE DE CARGA MASIVA --- */}
      {/* Se habilita solo cuando hay una empresa y un gestor seleccionados */}
      <div style={{ marginBottom: '30px' }}>
        {formulario.empresaId && formulario.gestorId ? (
           <CargaMasivaDeudores 
              empresaId={formulario.empresaId} 
              gestorId={formulario.gestorId} 
              onCargaExitosa={() => {
                 // Refrescamos la tabla al terminar la carga masiva
                 repoDeudores.obtenerPorEmpresa(formulario.empresaId).then(setDeudores);
              }}
           />
        ) : (
           <p style={{ color: 'var(--color-peligro)' }}>* Selecciona una Empresa y un Gestor arriba para habilitar la carga masiva.</p>
        )}
      </div>
    
      {/* --- TABLA DE DEUDORES REGISTRADOS --- */}
      <h3>Deudores Registrados en la Base de Datos</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
          <tr>
            <th style={{ padding: '10px', textAlign: 'left' }}>Nombre</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>DNI</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Saldo Pendiente</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Vencimiento</th>
          </tr>
        </thead>
        <tbody>
          {deudores.length === 0 ? (
             <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>No hay deudores registrados.</td></tr>
          ) : (
            deudores.map(d => (
              <tr key={d.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{d.nombre_completo}</td>
                <td style={{ padding: '10px' }}>{d.identificacion}</td>
                <td style={{ padding: '10px' }}>L. {d.saldo_pendiente}</td>
                <td style={{ padding: '10px' }}>{d.fecha_vencimiento}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
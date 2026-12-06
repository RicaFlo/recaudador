import { useState, useEffect } from 'react';
import { Empresa } from '../../dominio/Empresa';
import { RepositorioEmpresas } from '../../infraestructura/repositorioEmpresas';

// Instanciamos el repositorio (en un proyecto más grande, esto se inyectaría)
const repoEmpresas = new RepositorioEmpresas();

export function PaginaEmpresas() {
  const [formulario, setFormulario] = useState({
    razonSocial: '',
    rtn: '',
    contactoNombre: '',
    contactoTelefono: '',
    contactoEmail: '',
    comisionAcordada: ''
  });

  const [listaEmpresas, setListaEmpresas] = useState([]);
  const [cargando, setCargando] = useState(false);

  // Función para cargar las empresas desde Supabase
  const cargarEmpresas = async () => {
    try {
      const datos = await repoEmpresas.obtenerTodas();
      setListaEmpresas(datos || []);
    } catch (error) {
      console.error("Error al cargar:", error);
    }
  };

  // Cargar las empresas al montar el componente
  useEffect(() => {
    cargarEmpresas();
  }, []);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario({ ...formulario, [name]: value });
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setCargando(true);
    
    try {
      // 1. Creamos la instancia de la entidad de dominio
      const nuevaEmpresa = new Empresa({
        razonSocial: formulario.razonSocial,
        rtn: formulario.rtn,
        contactoNombre: formulario.contactoNombre,
        contactoTelefono: formulario.contactoTelefono,
        contactoEmail: formulario.contactoEmail,
        comisionAcordada: parseFloat(formulario.comisionAcordada) || 0
      });

      // 2. Validamos las reglas de negocio antes de guardar
      const validacion = nuevaEmpresa.esValida();
      if (!validacion.esValida) {
        alert("Errores:\n" + validacion.errores.join("\n"));
        setCargando(false);
        return;
      }

      // 3. Guardamos en Supabase
      await repoEmpresas.crear(nuevaEmpresa);

      // 4. Recargamos la lista y limpiamos el formulario
      await cargarEmpresas();
      setFormulario({
        razonSocial: '', rtn: '', contactoNombre: '',
        contactoTelefono: '', contactoEmail: '', comisionAcordada: ''
      });
      alert('Empresa guardada exitosamente');
    } catch (error) {
      console.error(error);
      alert('Error al guardar la empresa');
    } finally {
      setCargando(false);
    }
  };

  const estiloInput = {
    width: '100%', padding: '10px', marginBottom: '15px',
    borderRadius: '6px', border: '1px solid #ccc',
    fontFamily: 'var(--fuente-cuerpo)', fontSize: '1rem'
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Gestión de Empresas</h2>
      
      <div style={{ 
        backgroundColor: 'white', padding: '25px', borderRadius: '8px', 
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px', maxWidth: '600px'
      }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--color-secundario)' }}>Registrar Nueva Empresa</h3>
        
        <form onSubmit={manejarEnvio}>
          <input type="text" name="razonSocial" placeholder="Razón Social" value={formulario.razonSocial} onChange={manejarCambio} style={estiloInput} required />
          <input type="text" name="rtn" placeholder="RTN" value={formulario.rtn} onChange={manejarCambio} style={estiloInput} required />
          <input type="text" name="contactoNombre" placeholder="Nombre del Contacto" value={formulario.contactoNombre} onChange={manejarCambio} style={estiloInput} />
          <input type="text" name="contactoTelefono" placeholder="Teléfono de Contacto" value={formulario.contactoTelefono} onChange={manejarCambio} style={estiloInput} />
          <input type="email" name="contactoEmail" placeholder="Correo Electrónico" value={formulario.contactoEmail} onChange={manejarCambio} style={estiloInput} />
          <input type="number" name="comisionAcordada" placeholder="Comisión Acordada (%)" value={formulario.comisionAcordada} onChange={manejarCambio} style={estiloInput} />
          
          <button 
            type="submit" 
            disabled={cargando}
            style={{
              backgroundColor: cargando ? '#ccc' : 'var(--color-secundario)',
              color: 'white', border: 'none', padding: '12px 20px',
              borderRadius: '6px', cursor: cargando ? 'not-allowed' : 'pointer',
              fontWeight: 'bold', fontSize: '1rem', fontFamily: 'var(--fuente-cuerpo)'
            }}
          >
            {cargando ? 'Guardando...' : 'Guardar Empresa'}
          </button>
        </form>
      </div>

      <h3 style={{ marginBottom: '15px' }}>Empresas Registradas (Base de Datos)</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
        <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
          <tr>
            <th style={{ padding: '12px', textAlign: 'left' }}>Razón Social</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>RTN</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Contacto</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Comisión</th>
          </tr>
        </thead>
        <tbody>
          {listaEmpresas.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#777' }}>
                No hay empresas registradas en la base de datos.
              </td>
            </tr>
          ) : (
            listaEmpresas.map((emp) => (
              <tr key={emp.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{emp.razon_social}</td>
                <td style={{ padding: '12px' }}>{emp.rtn}</td>
                <td style={{ padding: '12px' }}>{emp.contacto_nombre}</td>
                <td style={{ padding: '12px' }}>{emp.comision_acordada}%</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
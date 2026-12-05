import { useState } from 'react';

export function PaginaEmpresas() {
  // Estado para manejar los datos del formulario
  const [formulario, setFormulario] = useState({
    razonSocial: '',
    rtn: '',
    contactoNombre: '',
    contactoTelefono: '',
    contactoEmail: '',
    comisionAcordada: ''
  });

  const [listaEmpresas, setListaEmpresas] = useState([]);

  // Manejador de cambios en los inputs
  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario({ ...formulario, [name]: value });
  };

  // Manejador del envío del formulario
  const manejarEnvio = (e) => {
    e.preventDefault();
    // Simulamos guardar en base de datos (por ahora en memoria)
    setListaEmpresas([...listaEmpresas, formulario]);
    // Limpiamos el formulario
    setFormulario({
      razonSocial: '',
      rtn: '',
      contactoNombre: '',
      contactoTelefono: '',
      contactoEmail: '',
      comisionAcordada: ''
    });
  };

  // Estilos reutilizables para los inputs
  const estiloInput = {
    width: '100%',
    padding: '10px',
    marginBottom: '15px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    fontFamily: 'var(--fuente-cuerpo)',
    fontSize: '1rem'
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Gestión de Empresas</h2>
      
      {/* FORMULARIO */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '25px', 
        borderRadius: '8px', 
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
        marginBottom: '30px',
        maxWidth: '600px'
      }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--color-secundario)' }}>Registrar Nueva Empresa</h3>
        
        <form onSubmit={manejarEnvio}>
          <input 
            type="text" name="razonSocial" placeholder="Razón Social" 
            value={formulario.razonSocial} onChange={manejarCambio} style={estiloInput} required 
          />
          <input 
            type="text" name="rtn" placeholder="RTN" 
            value={formulario.rtn} onChange={manejarCambio} style={estiloInput} required 
          />
          <input 
            type="text" name="contactoNombre" placeholder="Nombre del Contacto" 
            value={formulario.contactoNombre} onChange={manejarCambio} style={estiloInput} 
          />
          <input 
            type="text" name="contactoTelefono" placeholder="Teléfono de Contacto" 
            value={formulario.contactoTelefono} onChange={manejarCambio} style={estiloInput} 
          />
          <input 
            type="email" name="contactoEmail" placeholder="Correo Electrónico" 
            value={formulario.contactoEmail} onChange={manejarCambio} style={estiloInput} 
          />
          <input 
            type="number" name="comisionAcordada" placeholder="Comisión Acordada (%)" 
            value={formulario.comisionAcordada} onChange={manejarCambio} style={estiloInput} 
          />
          
          <button 
            type="submit" 
            style={{
              backgroundColor: 'var(--color-secundario)',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              fontFamily: 'var(--fuente-cuerpo)'
            }}
          >
            Guardar Empresa
          </button>
        </form>
      </div>

      {/* TABLA DE EMPRESAS (Simulada) */}
      <h3 style={{ marginBottom: '15px' }}>Empresas Registradas</h3>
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
                No hay empresas registradas aún.
              </td>
            </tr>
          ) : (
            listaEmpresas.map((emp, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{emp.razonSocial}</td>
                <td style={{ padding: '12px' }}>{emp.rtn}</td>
                <td style={{ padding: '12px' }}>{emp.contactoNombre}</td>
                <td style={{ padding: '12px' }}>{emp.comisionAcordada}%</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
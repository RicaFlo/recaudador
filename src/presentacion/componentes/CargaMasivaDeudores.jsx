import { useState } from 'react';
import Papa from 'papaparse';
import { Deudor } from '../../dominio/Deudor';
import { RepositorioDeudores } from '../../infraestructura/repositorioDeudores';

const repoDeudores = new RepositorioDeudores();

export function CargaMasivaDeudores({ empresaId, gestorId, onCargaExitosa }) {
  const [archivo, setArchivo] = useState(null);
  const [datosPrevisualizacion, setDatosPrevisualizacion] = useState([]);
  const [columnas, setColumnas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const manejarArchivo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setArchivo(file);
    setError('');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (resultados) => {
        if (resultados.data.length > 0) {
          setColumnas(Object.keys(resultados.data[0]));
          setDatosPrevisualizacion(resultados.data.slice(0, 5));
        } else {
          setError('El archivo está vacío o no tiene el formato correcto.');
        }
      },
      error: (err) => {
        setError('Error al leer el archivo: ' + err.message);
      }
    });
  };

  const confirmarCarga = async () => {
    if (!archivo) return;
    setCargando(true);
    setError('');

    Papa.parse(archivo, {
      header: true,
      skipEmptyLines: true,
      complete: async (resultados) => {
        try {
          const todasLasFilas = resultados.data;
          // Volvemos a un tamaño de lote seguro (100 es rápido y estable)
          const TAMANO_LOTE = 100; 
          
          const todosLosDeudores = todasLasFilas.map(fila => 
            Deudor.desdeCSV(fila, empresaId, gestorId)
          );

          // Procesamos SECUENCIALMENTE (uno por uno) usando un bucle for...of
          let procesados = 0;
          for (let i = 0; i < todosLosDeudores.length; i += TAMANO_LOTE) {
            const lote = todosLosDeudores.slice(i, i + TAMANO_LOTE);
            
            // Esperamos a que ESTE lote termine antes de pasar al siguiente
            await repoDeudores.crearMasivo(lote);
            
            procesados += lote.length;
            // Opcional: Actualizar un mensaje de progreso en el estado si quisieras
            console.log(`Procesados: ${procesados} de ${todosLosDeudores.length}`);
          }
          
          alert(`¡Éxito! Se cargaron ${todosLosDeudores.length} deudores.`);
          setArchivo(null);
          setDatosPrevisualizacion([]);
          setColumnas([]);
          if (onCargaExitosa) onCargaExitosa();
          
        } catch (err) {
          setError('Error al guardar en base de datos: ' + err.message);
        } finally {
          setCargando(false);
        }
      }
    });
  };

  // Estilos para el componente
  const estiloContenedor = {
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '20px',
    border: '1px solid #e0e0e0'
  };

  const estiloBotonArchivo = {
    display: 'inline-block',
    padding: '10px 20px',
    backgroundColor: 'var(--color-primario)',
    color: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1rem',
    textAlign: 'center',
    marginBottom: '10px'
  };

  return (
    <div style={estiloContenedor}>
      <h3 style={{ marginBottom: '15px', color: 'var(--color-primario)', borderBottom: '2px solid var(--color-secundario)', paddingBottom: '5px' }}>
        📁 Carga Masiva de Deudores (CSV)
      </h3>
      
      {!archivo ? (
        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '2px dashed #ccc' }}>
          <p style={{ marginBottom: '15px', color: '#555' }}>
            Selecciona un archivo CSV con la cartera de deudores.
          </p>
          
          {/* Botón estilizado que activa el input de archivo oculto */}
          <label htmlFor="file-upload" style={estiloBotonArchivo}>
            Seleccionar Archivo CSV
          </label>
          <input 
            id="file-upload" 
            type="file" 
            accept=".csv" 
            onChange={manejarArchivo} 
            style={{ display: 'none' }} 
          />
        </div>
      ) : (
        <div>
          <p style={{ marginBottom: '15px', fontWeight: 'bold', color: 'green' }}>
            Archivo seleccionado: {archivo.name}
          </p>
          
          <h4 style={{ marginBottom: '10px' }}>Previsualización (Primeras 5 filas):</h4>
          <div style={{ overflowX: 'auto', maxHeight: '300px', marginBottom: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead style={{ backgroundColor: 'var(--color-primario)', color: 'white' }}>
                <tr>
                  {columnas.map(col => <th key={col} style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>{col}</th>)}
                </tr>
              </thead>
              <tbody>
                {datosPrevisualizacion.map((fila, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #ddd', backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white' }}>
                    {columnas.map(col => <td key={col} style={{ padding: '8px', whiteSpace: 'nowrap' }}>{fila[col]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={confirmarCarga} 
              disabled={cargando}
              style={{ backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              {cargando ? 'Procesando...' : 'Confirmar y Guardar'}
            </button>
            <button 
              onClick={() => { setArchivo(null); setDatosPrevisualizacion([]); setColumnas([]); }}
              style={{ backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Cancelar / Revertir
            </button>
          </div>
        </div>
      )}

      {error && <p style={{ color: 'red', marginTop: '15px', fontWeight: 'bold' }}>{error}</p>}
    </div>
  );
}
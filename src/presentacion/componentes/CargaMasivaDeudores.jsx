import { useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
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

    const extension = file.name.split('.').pop().toLowerCase();

    if (extension === 'csv') {
      // Lógica para CSV
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (resultados) => {
          if (resultados.data.length > 0) {
            setColumnas(Object.keys(resultados.data[0]));
            setDatosPrevisualizacion(resultados.data.slice(0, 5));
          } else {
            setError('El archivo CSV está vacío.');
          }
        },
        error: (err) => setError('Error al leer CSV: ' + err.message)
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      // Lógica para Excel
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        
        // Convertir Excel a JSON
        const data = XLSX.utils.sheet_to_json(ws, { defval: "" });
        
        if (data.length > 0) {
          setColumnas(Object.keys(data[0]));
          setDatosPrevisualizacion(data.slice(0, 5));
        } else {
          setError('El archivo Excel está vacío.');
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setError('Formato no soportado. Usa CSV o Excel (.xlsx).');
    }
  };

  const confirmarCarga = async () => {
    if (!archivo) return;
    setCargando(true);
    setError('');

    const extension = archivo.name.split('.').pop().toLowerCase();
    
    const procesarDatos = async (todasLasFilas) => {
      try {
        const TAMANO_LOTE = 100;
        const todosLosDeudores = todasLasFilas.map(fila => 
          Deudor.desdeCSV(fila, empresaId, gestorId)
        );

        for (let i = 0; i < todosLosDeudores.length; i += TAMANO_LOTE) {
          const lote = todosLosDeudores.slice(i, i + TAMANO_LOTE);
          await repoDeudores.crearMasivo(lote);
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
    };

    if (extension === 'csv') {
      Papa.parse(archivo, {
        header: true,
        skipEmptyLines: true,
        complete: async (resultados) => await procesarDatos(resultados.data)
      });
    } else {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { defval: "" });
        await procesarDatos(data);
      };
      reader.readAsBinaryString(archivo);
    }
  };

  const estiloContenedor = {
    backgroundColor: '#fff', padding: '20px', borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '20px',
    border: '1px solid #e0e0e0'
  };

  return (
    <div style={estiloContenedor}>
      <h3 style={{ marginBottom: '15px', color: 'var(--color-primario)' }}>
        📁 Carga Masiva (CSV o Excel)
      </h3>
      
      {!archivo ? (
        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '2px dashed #ccc' }}>
          <p style={{ marginBottom: '15px', color: '#555' }}>
            Selecciona un archivo CSV o Excel con la cartera de deudores.
          </p>
          <label htmlFor="file-upload" style={{ display: 'inline-block', padding: '10px 20px', backgroundColor: 'var(--color-primario)', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Seleccionar Archivo (CSV / XLSX)
          </label>
          <input id="file-upload" type="file" accept=".csv, .xlsx, .xls" onChange={manejarArchivo} style={{ display: 'none' }} />
        </div>
      ) : (
        <div>
          <p style={{ marginBottom: '15px', fontWeight: 'bold', color: 'green' }}>
            Archivo: {archivo.name}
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
            <button onClick={confirmarCarga} disabled={cargando} style={{ backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              {cargando ? 'Procesando...' : 'Confirmar y Guardar'}
            </button>
            <button onClick={() => { setArchivo(null); setDatosPrevisualizacion([]); setColumnas([]); }} style={{ backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {error && <p style={{ color: 'red', marginTop: '15px', fontWeight: 'bold' }}>{error}</p>}
    </div>
  );
}
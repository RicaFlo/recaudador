import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from './infraestructura/ClienteSupabase';

// Importación de Páginas
import { PaginaLogin } from './presentacion/paginas/PaginaLogin';
import { Layout } from './presentacion/componentes/Layout';
import { PaginaEmpresas } from './presentacion/paginas/PaginaEmpresas';
import { PaginaDeudores } from './presentacion/paginas/PaginaDeudores';
import { PaginaGestores } from './presentacion/paginas/PaginaGestores';
import { PaginaDashboard } from './presentacion/paginas/PaginaDashboard';
import { PaginaAdmin } from './presentacion/paginas/PaginaAdmin';
import { PaginaDetalleDeudor } from './presentacion/paginas/PaginaDetalleDeudor';

// 1. Componente para verificar que el usuario esté logueado
function RutaProtegida({ children }) {
  const [session, setSession] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCargando(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  if (cargando) return <div style={{ padding: '50px', textAlign: 'center' }}>Cargando sistema...</div>;
  if (!session) return <Navigate to="/login" replace />;

  return children;
}

// 2. Componente para verificar que el usuario sea el Administrador (Jefe)
function RutaAdmin({ children }) {
  const [esAdmin, setEsAdmin] = useState(null);
  
  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Consultamos la tabla de perfiles para saber el rol
        const { data: perfil } = await supabase
          .from('perfiles')
          .select('rol')
          .eq('id', user.id)
          .single();
          
        setEsAdmin(perfil?.rol === 'admin');
      } else {
        setEsAdmin(false);
      }
    };
    checkAdmin();
  }, []);

  if (esAdmin === null) return <div style={{ padding: '50px', textAlign: 'center' }}>Verificando permisos...</div>;
  if (!esAdmin) return <Navigate to="/dashboard" replace />; // Si es gestor, lo mandamos a su dashboard

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública */}
        <Route path="/login" element={<PaginaLogin />} />
        
        {/* Rutas privadas (requieren login) */}
        <Route path="/" element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }>
          {/* Dashboard (Visible para Admin y Gestores) */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<PaginaDashboard />} />

          {/* Rutas exclusivas del Administrador (RutaAdmin) */}
          <Route path="empresas" element={<RutaAdmin><PaginaEmpresas /></RutaAdmin>} />
          <Route path="deudores" element={<RutaAdmin><PaginaDeudores /></RutaAdmin>} />
          <Route path="gestores" element={<RutaAdmin><PaginaGestores /></RutaAdmin>} />
          <Route path="admin" element={<RutaAdmin><PaginaAdmin /></RutaAdmin>} />
          <Route path="deudor/:id" element={<PaginaDetalleDeudor />} />
          
          {/* Ruta de error 404 */}
          <Route path="*" element={
            <div style={{ padding: '50px', textAlign: 'center' }}>
              <h1>404 - Página no encontrada</h1>
              <p>La ruta que buscas no existe o no tienes permisos.</p>
            </div>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
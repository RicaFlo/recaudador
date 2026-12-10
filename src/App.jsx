import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './presentacion/componentes/Layout';
import { PaginaEmpresas } from './presentacion/paginas/PaginaEmpresas';
import { PaginaDeudores } from './presentacion/paginas/PaginaDeudores';
import { PaginaGestores } from './presentacion/paginas/PaginaGestores';
import { PaginaDashboard } from './presentacion/paginas/PaginaDashboard';
import { PaginaAdmin } from './presentacion/paginas/PaginaAdmin';
import { useState, useEffect } from 'react';
import { supabase } from './infraestructura/ClienteSupabase';
import { PaginaLogin } from './presentacion/paginas/PaginaLogin';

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

  if (cargando) return <div>Cargando...</div>;
  if (!session) return <Navigate to="/login" replace />;

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PaginaLogin />} />
        
        <Route path="/" element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="empresas" element={<PaginaEmpresas />} />
          <Route path="deudores" element={<PaginaDeudores />} />
          <Route path="gestores" element={<PaginaGestores />} />
          <Route path="dashboard" element={<PaginaDashboard />} />
          <Route path="admin" element={<PaginaAdmin />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
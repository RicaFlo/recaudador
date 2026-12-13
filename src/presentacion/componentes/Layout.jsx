import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../../infraestructura/ClienteSupabase';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [esAdmin, setEsAdmin] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Consultamos la tabla de perfiles para saber el rol
        const { data: perfil } = await supabase
          .from('perfiles')
          .select('rol')
          .eq('id', user.id)
          .single();

        // Si el rol es 'admin', mostramos todo
        setEsAdmin(perfil?.rol === 'admin');
      }
      setCargando(false);
    };
    checkRole();
  }, []);

  const manejarLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (cargando) return null;

  // Estilos reutilizables para los enlaces
  const linkStyle = (path) => ({
    color: location.pathname === path ? 'var(--color-fondo-suave)' : 'white',
    textDecoration: 'none',
    fontWeight: location.pathname === path ? 'bold' : 'normal',
    fontSize: '1.2rem',
    paddingBottom: '5px'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', fontFamily: 'var(--fuente-cuerpo)' }}>
      
      {/* BARRA SUPERIOR */}
      <header style={{ 
        display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-primario)',
        color: 'var(--color-texto-claro)', padding: '0 20px', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ fontWeight: 'bold', marginRight: '40px', fontSize: '1.5rem', fontFamily: 'var(--fuente-titulos)' }}>
          Recaudador
        </div>
        
        <nav style={{ display: 'flex', gap: '25px', alignItems: 'center', flex: 1 }}>
          
          {/* Dashboard (Visible para todos) */}
          <Link to="/dashboard" style={linkStyle('/dashboard')}>
            Dashboard
          </Link>

          {/* Menús exclusivos del Administrador */}
          {esAdmin && (
            <>
              <Link to="/empresas" style={linkStyle('/empresas')}>Empresas</Link>
              <Link to="/deudores" style={linkStyle('/deudores')}>Deudores</Link>
              <Link to="/gestores" style={linkStyle('/gestores')}>Gestores</Link>
              <Link to="/admin" style={linkStyle('/admin')}>Admin</Link>
            </>
          )}

          {/* Botón de Cerrar Sesión */}
          <button 
            onClick={manejarLogout} 
            style={{ 
              marginLeft: 'auto', 
              backgroundColor: 'transparent', 
              color: 'white', 
              border: '1px solid white', 
              padding: '6px 15px', 
              borderRadius: '5px', 
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Cerrar Sesión
          </button>
        </nav>
      </header>

      {/* CONTENIDO DE LAS PÁGINAS */}
      <main style={{ padding: '20px', flex: 1, backgroundColor: 'var(--color-fondo-app)' }}>
        <Outlet />
      </main>
    </div>
  );
}
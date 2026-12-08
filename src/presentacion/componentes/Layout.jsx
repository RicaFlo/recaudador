import { Outlet, Link, useLocation } from 'react-router-dom';

export function Layout() {
  const location = useLocation();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* BARRA SUPERIOR CON PALETA CORPORATIVA */}
      <header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        backgroundColor: 'var(--color-primario)',
        color: 'var(--color-texto-claro)', 
        padding: '0 20px', 
        height: '55px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ fontWeight: 'bold', marginRight: '40px', fontSize: '2.0rem', letterSpacing: '1px', fontFamily: 'var(--fuente-titulos)'  }}>
          Recaudador
        </div>
        
        <nav style={{ display: 'flex', gap: '20px' }}>
          <Link 
            to="/empresas" 
            style={{ 
              color: location.pathname === '/empresas' ? 'var(--color-fondo-suave)' : 'var(--color-texto-claro)', 
              textDecoration: 'none',
              fontWeight: location.pathname === '/empresas' ? 'bold' : 'normal',
              paddingBottom: '5px',
              fontSize: '1.5rem'
            }}
          >
            Empresas
          </Link>
          <Link 
            to="/deudores" 
            style={{ 
              color: location.pathname === '/deudores' ? 'var(--color-fondo-suave)' : 'var(--color-texto-claro)', 
              textDecoration: 'none',
              fontWeight: location.pathname === '/deudores' ? 'bold' : 'normal',
              paddingBottom: '5px',
              fontSize: '1.5rem'
            }}
          >
            Deudores
          </Link>
          <Link 
            to="/gestores" 
            style={{ 
            color: location.pathname === '/gestores' ? 'var(--color-fondo-suave)' : 'var(--color-texto-claro)', 
            textDecoration: 'none',
            fontWeight: location.pathname === '/gestores' ? 'bold' : 'normal',
            paddingBottom: '5px',
            fontSize: '1.5rem'
            }}
        >
            Gestores
            </Link>
            <Link to="/dashboard"
            style={{ 
            color: location.pathname === '/dashboard' ? 'var(--color-fondo-suave)' : 'var(--color-texto-claro)', 
            textDecoration: 'none',
            fontWeight: location.pathname === '/dashboard' ? 'bold' : 'normal',
            paddingBottom: '5px',
            fontSize: '1.5rem'
            }}
        >
            Dashboard</Link>
            <Link 
            to="/admin" 
            style={{ 
            color: location.pathname === '/admin' ? 'var(--color-fondo-suave)' : 'var(--color-texto-claro)', 
            textDecoration: 'none',
            fontWeight: location.pathname === '/admin' ? 'bold' : 'normal',
            paddingBottom: '5px',
            fontSize: '1.5rem'
            }}
>
  Admin
</Link>
        </nav>
      </header>

      {/* ÁREA DE CONTENIDO */}
      <main style={{ padding: '20px', flex: 1, backgroundColor: 'var(--color-fondo-app)' }}>
        <Outlet />
      </main>
      
    </div>
  );
}
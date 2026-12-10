import { useState } from 'react';
import { supabase } from '../../infraestructura/ClienteSupabase';

export function PaginaLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const manejarLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setError('Credenciales incorrectas. Verifica tu correo y contraseña.');
    } else {
      // Redirigir al dashboard después del login exitoso
      window.location.href = '/dashboard';
    }
    setCargando(false);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--color-fondo-app)' }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px', color: 'var(--color-primario)' }}>Recaudador - Bufete Legal</h2>
        
        {error && <p style={{ color: 'var(--color-peligro)', marginBottom: '15px', textAlign: 'center', backgroundColor: '#fce4e4', padding: '10px', borderRadius: '5px' }}>{error}</p>}

        <form onSubmit={manejarLogin}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo Electrónico</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '6px', border: '1px solid #ccc' }}
          />

          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contraseña</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ width: '100%', padding: '10px', marginBottom: '30px', borderRadius: '6px', border: '1px solid #ccc' }}
          />

          <button 
            type="submit" 
            disabled={cargando}
            style={{ width: '100%', padding: '12px', backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {cargando ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}
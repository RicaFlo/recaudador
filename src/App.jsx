import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './presentacion/componentes/Layout';
import { PaginaEmpresas } from './presentacion/paginas/PaginaEmpresas';
import { PaginaDeudores } from './presentacion/paginas/PaginaDeudores';
import { PaginaGestores } from './presentacion/paginas/PaginaGestores';
import { PaginaDashboard } from './presentacion/paginas/PaginaDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Redirige a /empresas por defecto */}
          <Route index element={<Navigate to="/empresas" replace />} />
          <Route path="empresas" element={<PaginaEmpresas />} />
          <Route path="deudores" element={<PaginaDeudores />} />
          <Route path="gestores" element={<PaginaGestores />} />
          <Route path="dashboard" element={<PaginaDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
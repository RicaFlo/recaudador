# Recaudador - Sistema de Gestión de Cartera

## Código de Verificación
LEARN-CAP-0C0DED37

## Descripción del Proyecto
Recaudador es una plataforma web diseñada para optimizar la gestión de carteras de deudores en bufetes legales y agencias de cobro. El sistema resuelve el problema crítico de manejar información mediante archivos de Excel gigantes que ralentizan los equipos y dificultan la visualización de datos en tiempo real. 

La aplicación permite registrar clientes (empresas o personas), cargar deudores de forma masiva a través de archivos CSV/Excel, y asignar dinámicamente cada deudor a un gestor de cobro específico. Además, incluye un panel de control (dashboard) donde se puede visualizar el historial de gestión de cada deudor, registrar visitas y actualizar su estado (pendiente, en negociación, pagado), todo en una interfaz rápida y ligera.

## Stack Tecnológico
El proyecto está construido bajo los principios de la Arquitectura Hexagonal (Puertos y Adaptadores) para garantizar un bajo acoplamiento y una alta cohesión, facilitando las pruebas unitarias y el mantenimiento a largo plazo.
- **Frontend:** React + Vite
- **Backend / Base de Datos:** Supabase (PostgreSQL)
- **Estilos:** CSS Modules / Tailwind (a definir)
- **Hosting:** Cloudflare Pages / Vercel

## Estructura de Carpetas (Clean Architecture)
- `src/domain`: Entidades puras y reglas de negocio (ej. validación de saldos, cálculo de mora).
- `src/infrastructure`: Adaptadores de conexión con Supabase y librerías externas.
- `src/presentation`: Componentes visuales de React, formularios y páginas.

## Hoja de Ruta (Roadmap)
1. **Módulo de Empresas:** Registro y gestión de los clientes (tenants) de la agencia.
2. **Carga Masiva:** Implementación de un parser de CSV seguro y validación de datos.
3. **Gestión de Cartera:** Panel de visualización de deudores por empresa.
4. **Módulo de Pagos:** Registro de abonos y cálculo automático de saldos pendientes.
5. **Módulo de Gestores:** Asignación de deudores y seguimiento de metas.

## Guía de Instalación Local
1. Clona el repositorio: `git clone https://github.com/RicaFlo/recaudador.git`
2. Instala las dependencias: `npm install`
3. Configura las variables de entorno.
<<<<<<< HEAD
4. Inicia el servidor de desarrollo: `npm run dev`
=======
4. Inicia el servidor de desarrollo: `npm run dev`
>>>>>>> 69e6dd34e0e01b60bc36b9ba7145dfbe28342c42

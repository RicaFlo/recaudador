```markdown
# ADR-001: Elección de Base de Datos (Persistencia)

## Contexto
El sistema necesita almacenar información sensible de deudores y registros financieros (abonos). El equipo es pequeño (1 desarrollador) y no hay presupuesto para infraestructura de servidores propia.

## Decisión
Se decide utilizar **Supabase (PostgreSQL)** como base de datos en la nube.

## Consecuencias
*   **Positivas:** Ahorro total en costos de infraestructura. Supabase ofrece una base de datos relacional real (PostgreSQL), lo que garantiza la integridad de los datos financieros (transacciones ACID). Es fácil de integrar con React.
*   **Negativas:** Dependencia de un proveedor externo (Vendor Lock-in). Si el proyecto crece mucho, los costos de Supabase podrían aumentar.
# ADR-002: Estrategia de Autenticación Inicial

## Contexto
El sistema maneja información confidencial. Sin embargo, para la fase de MVP (Producto Mínimo Viable), el bufete necesita empezar a operar rápidamente y validar el flujo de trabajo antes de invertir tiempo en un sistema de login complejo.

## Decisión
Se decide **omitir temporalmente la autenticación de usuarios** (login) y desactivar las políticas de RLS (Row Level Security) en Supabase para agilizar el desarrollo, asumiendo que el sistema se desplegará inicialmente en un entorno controlado.

## Consecuencias
*   **Positivas:** Desarrollo mucho más rápido. El jefe y los gestores pueden empezar a usar el sistema de inmediato sin fricción.
*   **Negativas:** El portal no está protegido por contraseña. Cualquier persona con la URL puede acceder a los datos. Es una deuda técnica de seguridad que debe pagarse antes de escalar a más usuarios o exponer la app públicamente a gran escala.
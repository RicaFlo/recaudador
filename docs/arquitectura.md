# Arquitectura del Sistema Recaudador (C4)

## Nivel 1: Contexto
Este diagrama muestra cómo interactúa el sistema con los actores externos.

```mermaid
C4Context
    title Diagrama de Contexto - Sistema Recaudador
    Person(jefe, "Jefe del Bufete", "Administrador que supervisa métricas y cartera.")
    Person(gestor, "Gestor de Cobros", "Empleado que gestiona deudores y registra abonos.")
    System(sistema, "Recaudador", "Sistema web de gestión de cartera y cobros judiciales.")
    System_Ext(supabase, "Supabase", "Base de datos PostgreSQL en la nube y autenticación.")
    
    Rel(jefe, sistema, "Supervisa métricas y cartera", "HTTPS")
    Rel(gestor, sistema, "Gestiona deudores y abonos", "HTTPS")
    Rel(sistema, supabase, "Lee y escribe datos", "HTTPS/SQL")

    
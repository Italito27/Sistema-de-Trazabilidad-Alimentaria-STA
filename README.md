# STA Mangos (Supabase) - Arquitectura 3 Capas ESTRICTA

## Capas y reglas
- Controllers (Presentación): HTTP únicamente. NO DB.
- Services (Negocio): validaciones y reglas. Solo llama Repos.
- Repositories (Datos): solo acceso a Supabase.

Dependencias permitidas:
Controllers -> Services -> Repositories -> Supabase

## Cómo ejecutar
1) Crear tablas en Supabase (ver SQL).
2) Crear `.env` desde `.env.example` y colocar credenciales.
3) Instalar deps:
```bash
npm install

# Atlantic City 3 (Frontend) + API mínima (Vercel Functions)

## Qué se cambió
- `script.js`: login y registro ahora llaman a:
  - `POST /api/login`
  - `POST /api/register`

## Deploy recomendado
1) Sube esta carpeta a Vercel como un proyecto (Framework: Other).
2) En Vercel -> Settings -> Environment Variables agrega:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

## Supabase (tabla mínima)
Crea esta tabla en el SQL editor:

```sql
create table if not exists users (
  id bigint generated always as identity primary key,
  username text unique not null,
  dni text,
  pass_hash text not null,
  nivel text default 'Oro',
  created_at timestamp with time zone default now()
);
```

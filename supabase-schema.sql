-- Schema para la app de estudio Quinto
-- Ejecutar en el SQL Editor de Supabase

-- Tabla de cursos (1º–6º Primaria)
create table if not exists cursos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  orden int not null default 0,
  created_at timestamptz default now()
);

-- Tabla de asignaturas
create table if not exists asignaturas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  icono text not null default '📚',
  color text not null default '#6366f1',
  orden int not null default 0,
  created_at timestamptz default now()
);

-- Tabla de temas
create table if not exists temas (
  id uuid primary key default gen_random_uuid(),
  asignatura_id uuid not null references asignaturas(id) on delete cascade,
  nombre text not null,
  descripcion text,
  tipo text not null default 'flashcard',
  orden int not null default 0,
  created_at timestamptz default now()
);

-- Relación muchos a muchos entre cursos y temas
create table if not exists curso_tema (
  curso_id uuid not null references cursos(id) on delete cascade,
  tema_id uuid not null references temas(id) on delete cascade,
  primary key (curso_id, tema_id)
);

-- Tabla de tarjetas (flashcards)
create table if not exists tarjetas (
  id uuid primary key default gen_random_uuid(),
  tema_id uuid not null references temas(id) on delete cascade,
  frente text not null,
  reverso text not null,
  orden int not null default 0,
  created_at timestamptz default now()
);

-- Índices para mejorar rendimiento
create index if not exists temas_asignatura_id_idx on temas(asignatura_id);
create index if not exists curso_tema_curso_id_idx on curso_tema(curso_id);
create index if not exists curso_tema_tema_id_idx on curso_tema(tema_id);
create index if not exists tarjetas_tema_id_idx on tarjetas(tema_id);

-- RLS: habilitar en todas las tablas
alter table cursos enable row level security;
alter table asignaturas enable row level security;
alter table temas enable row level security;
alter table curso_tema enable row level security;
alter table tarjetas enable row level security;

-- Políticas: lectura pública para todos (no hay login de alumno)
create policy "Lectura pública de cursos" on cursos for select using (true);
create policy "Lectura pública de asignaturas" on asignaturas for select using (true);
create policy "Lectura pública de temas" on temas for select using (true);
create policy "Lectura pública de curso_tema" on curso_tema for select using (true);
create policy "Lectura pública de tarjetas" on tarjetas for select using (true);

-- Las operaciones de escritura se hacen desde el servidor usando service_role key
-- (no necesitan políticas RLS adicionales, service_role bypasea RLS)

-- Tabla de sesiones de estudio (para seguimiento del padre)
create table if not exists sesiones (
  id uuid primary key default gen_random_uuid(),
  tema_id uuid not null references temas(id) on delete cascade,
  fecha timestamptz default now(),
  total int not null,
  aciertos int not null,
  fallos int not null,
  ronda int not null default 1
);

create index if not exists sesiones_tema_id_idx on sesiones(tema_id);
create index if not exists sesiones_fecha_idx on sesiones(fecha desc);

alter table sesiones enable row level security;
-- Escritura pública (el alumno no tiene login)
create policy "Insertar sesiones" on sesiones for insert with check (true);
-- Lectura solo desde el admin (service_role bypasea RLS)

-- Datos de ejemplo para empezar
insert into cursos (nombre, orden) values
  ('1º Primaria', 1),
  ('2º Primaria', 2),
  ('3º Primaria', 3),
  ('4º Primaria', 4),
  ('5º Primaria', 5),
  ('6º Primaria', 6)
on conflict do nothing;

insert into asignaturas (nombre, icono, color, orden) values
  ('Inglés', '🇬🇧', '#3b82f6', 1),
  ('Matemáticas', '🔢', '#10b981', 2),
  ('Lengua', '📖', '#f59e0b', 3),
  ('Ciencias Naturales', '🌿', '#22c55e', 4),
  ('Ciencias Sociales', '🌍', '#8b5cf6', 5)
on conflict do nothing;

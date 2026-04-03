-- Migración: añadir columna tipo a temas
-- Ejecutar en el SQL Editor de Supabase si ya tienes la tabla creada

alter table temas
  add column if not exists tipo text not null default 'flashcard';

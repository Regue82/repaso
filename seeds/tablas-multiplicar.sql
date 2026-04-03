-- Seed: Tablas de multiplicar para 2º Primaria
-- Ejecutar en el SQL Editor de Supabase
-- Requiere que existan "2º Primaria" en cursos y "Matemáticas" en asignaturas

do $$
declare
  v_curso_id   uuid;
  v_asig_id    uuid;
  v_tema_id    uuid;
  t            int;
  i            int;
begin

  -- Obtener IDs
  select id into v_curso_id from cursos where nombre = '2º Primaria' limit 1;
  select id into v_asig_id  from asignaturas where nombre = 'Matemáticas' limit 1;

  if v_curso_id is null then
    raise exception 'No se encontró el curso "2º Primaria". Comprueba que existe en la tabla cursos.';
  end if;
  if v_asig_id is null then
    raise exception 'No se encontró la asignatura "Matemáticas". Comprueba que existe en la tabla asignaturas.';
  end if;

  -- Crear un tema por cada tabla del 1 al 10
  for t in 1..10 loop

    insert into temas (asignatura_id, nombre, descripcion, tipo, orden)
    values (
      v_asig_id,
      'Tabla del ' || t,
      'Multiplicaciones del ' || t || ' del 1 al 10',
      'multiple_choice',
      t
    )
    returning id into v_tema_id;

    -- Asociar al curso 2º Primaria
    insert into curso_tema (curso_id, tema_id)
    values (v_curso_id, v_tema_id);

    -- Insertar las 10 tarjetas de esta tabla
    for i in 1..10 loop
      insert into tarjetas (tema_id, frente, reverso, orden)
      values (
        v_tema_id,
        t || ' × ' || i,
        (t * i)::text,
        i
      );
    end loop;

  end loop;

  raise notice 'Tablas del 1 al 10 creadas correctamente para 2º Primaria.';
end;
$$;

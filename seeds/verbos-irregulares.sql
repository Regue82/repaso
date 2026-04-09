-- ============================================================
-- Verbos irregulares en inglés — 5º Primaria
-- Campos: Infinitivo | Pasado | Participio | Traducción
--
-- INSTRUCCIONES:
--   1. Ejecuta primero el SELECT comentado para ver los temas disponibles
--      y confirmar el nombre exacto del tema de verbos.
--   2. Ajusta v_nombre_tema si es necesario.
--   3. Ejecuta el bloque DO completo.
-- ============================================================

-- PASO 1 — Ver temas disponibles (ejecuta esto primero)
-- SELECT t.id, t.nombre, t.tipo, a.nombre as asignatura
-- FROM temas t JOIN asignaturas a ON a.id = t.asignatura_id
-- ORDER BY a.nombre, t.nombre;

-- ============================================================
-- PASO 2 — Script principal
-- ============================================================

DO $$
DECLARE
  v_tema_id uuid;
  v_nombre_tema text := 'Verbos irregulares';  -- ← AJUSTA si el nombre es diferente
BEGIN

  SELECT id INTO v_tema_id
  FROM temas
  WHERE nombre ILIKE v_nombre_tema
  LIMIT 1;

  IF v_tema_id IS NULL THEN
    RAISE EXCEPTION 'Tema "%" no encontrado. Ajusta v_nombre_tema.', v_nombre_tema;
  END IF;

  -- Actualizar tipo a escritura
  UPDATE temas SET tipo = 'escritura' WHERE id = v_tema_id;

  -- Eliminar tarjetas antiguas
  DELETE FROM tarjetas WHERE tema_id = v_tema_id;

  -- Insertar verbos: frente = infinitivo mostrado, reverso = infinitivo | pasado | participio | traducción
  INSERT INTO tarjetas (tema_id, frente, reverso, orden) VALUES
    (v_tema_id, 'be',     'be | was/were | been      | ser/estar',    1),
    (v_tema_id, 'have',   'have | had | had           | tener',        2),
    (v_tema_id, 'do',     'do | did | done             | hacer',        3),
    (v_tema_id, 'go',     'go | went | gone            | ir',           4),
    (v_tema_id, 'come',   'come | came | come          | venir',        5),
    (v_tema_id, 'get',    'get | got | got             | conseguir',    6),
    (v_tema_id, 'give',   'give | gave | given         | dar',          7),
    (v_tema_id, 'take',   'take | took | taken         | coger/tomar',  8),
    (v_tema_id, 'see',    'see | saw | seen            | ver',          9),
    (v_tema_id, 'know',   'know | knew | known         | saber',        10),
    (v_tema_id, 'think',  'think | thought | thought   | pensar',       11),
    (v_tema_id, 'say',    'say | said | said           | decir',        12),
    (v_tema_id, 'make',   'make | made | made          | hacer/fabricar', 13),
    (v_tema_id, 'put',    'put | put | put             | poner',        14),
    (v_tema_id, 'run',    'run | ran | run             | correr',       15),
    (v_tema_id, 'eat',    'eat | ate | eaten           | comer',        16),
    (v_tema_id, 'drink',  'drink | drank | drunk       | beber',        17),
    (v_tema_id, 'write',  'write | wrote | written     | escribir',     18),
    (v_tema_id, 'read',   'read | read | read          | leer',         19),
    (v_tema_id, 'speak',  'speak | spoke | spoken      | hablar',       20),
    (v_tema_id, 'buy',    'buy | bought | bought       | comprar',      21),
    (v_tema_id, 'find',   'find | found | found        | encontrar',    22),
    (v_tema_id, 'feel',   'feel | felt | felt          | sentir',       23),
    (v_tema_id, 'leave',  'leave | left | left         | salir/dejar',  24),
    (v_tema_id, 'sleep',  'sleep | slept | slept       | dormir',       25),
    (v_tema_id, 'swim',   'swim | swam | swum          | nadar',        26),
    (v_tema_id, 'fly',    'fly | flew | flown          | volar',        27),
    (v_tema_id, 'drive',  'drive | drove | driven      | conducir',     28),
    (v_tema_id, 'sing',   'sing | sang | sung          | cantar',       29),
    (v_tema_id, 'bring',  'bring | brought | brought   | traer',        30),
    (v_tema_id, 'sit',    'sit | sat | sat             | sentarse',     31),
    (v_tema_id, 'stand',  'stand | stood | stood       | estar de pie', 32),
    (v_tema_id, 'break',  'break | broke | broken      | romper',       33),
    (v_tema_id, 'choose', 'choose | chose | chosen     | elegir',       34),
    (v_tema_id, 'fall',   'fall | fell | fallen        | caer',         35),
    (v_tema_id, 'forget', 'forget | forgot | forgotten | olvidar',      36),
    (v_tema_id, 'grow',   'grow | grew | grown         | crecer',       37),
    (v_tema_id, 'hear',   'hear | heard | heard        | oír/escuchar', 38),
    (v_tema_id, 'lose',   'lose | lost | lost          | perder',       39),
    (v_tema_id, 'meet',   'meet | met | met            | conocer',      40),
    (v_tema_id, 'ride',   'ride | rode | ridden        | montar',       41),
    (v_tema_id, 'send',   'send | sent | sent          | enviar',       42),
    (v_tema_id, 'show',   'show | showed | shown       | mostrar',      43),
    (v_tema_id, 'teach',  'teach | taught | taught     | enseñar',      44),
    (v_tema_id, 'tell',   'tell | told | told          | contar/decir', 45),
    (v_tema_id, 'win',    'win | won | won             | ganar',        46),
    (v_tema_id, 'wear',   'wear | wore | worn          | llevar puesto',47),
    (v_tema_id, 'catch',  'catch | caught | caught     | atrapar',      48),
    (v_tema_id, 'cut',    'cut | cut | cut             | cortar',       49),
    (v_tema_id, 'hit',    'hit | hit | hit             | golpear',      50);

  RAISE NOTICE 'Listo. 50 tarjetas creadas para el tema "%".', v_nombre_tema;

END $$;

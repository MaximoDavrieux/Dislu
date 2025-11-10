-- ================================================================
-- Script SQL para poblar el dashboard con datos mock
-- Compatible con PostgreSQL 17.6 (Google Cloud SQL)
-- ================================================================
-- 
-- Este script crea:
-- - 1 Institución (UTN)
-- - 1 Admin + 8 Profesores + 50 Estudiantes
-- - 5 Cursos con inscripciones
-- - 15 Roadmaps con 60 Subjects
-- - 80 Materiales de estudio
-- - 150 Exámenes con 600 preguntas
-- - 200 Learning progress entries
-- - 40 Conversaciones con 300 mensajes
--
-- IMPORTANTE: Este script asume que las tablas están vacías.
-- Si necesitas limpiar primero, ejecuta:
-- TRUNCATE TABLE users, institution, courses, user_x_course, 
--   roadmap, subject, study_material, student_x_subject, 
--   learning_progress, exam, exam_question, conversation, message 
--   RESTART IDENTITY CASCADE;
-- ================================================================

BEGIN;

-- ================================================================
-- 1. INSTITUCIÓN
-- ================================================================
INSERT INTO institution (id, name, domain, created_at, modified_at) VALUES
('11111111-1111-1111-1111-111111111111', 'Universidad Tecnológica Nacional', 'frba.utn.edu.ar', NOW(), NOW());

-- ================================================================
-- 2. USUARIOS
-- ================================================================

-- Admin
INSERT INTO users (id, institution_id, is_admin, name, surname, email, password, banned, created_at, modified_at) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', true, 'Admin', 'Sistema', 'admin@frba.utn.edu.ar', 'admin123', false, NOW() - INTERVAL '180 days', NOW());

-- Profesores (8)
INSERT INTO users (id, institution_id, is_admin, name, surname, email, password, banned, created_at, modified_at) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', '11111111-1111-1111-1111-111111111111', false, 'Carlos', 'Rodríguez', 'carlos.rodriguez@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '150 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02', '11111111-1111-1111-1111-111111111111', false, 'María', 'García', 'maria.garcia@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '145 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03', '11111111-1111-1111-1111-111111111111', false, 'Juan', 'Martínez', 'juan.martinez@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '140 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb04', '11111111-1111-1111-1111-111111111111', false, 'Ana', 'López', 'ana.lopez@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '135 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb05', '11111111-1111-1111-1111-111111111111', false, 'Pedro', 'Fernández', 'pedro.fernandez@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '130 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb06', '11111111-1111-1111-1111-111111111111', false, 'Laura', 'González', 'laura.gonzalez@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '125 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb07', '11111111-1111-1111-1111-111111111111', false, 'Diego', 'Sánchez', 'diego.sanchez@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '120 days', NOW()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb08', '11111111-1111-1111-1111-111111111111', false, 'Sofía', 'Torres', 'sofia.torres@frba.utn.edu.ar', 'prof123', false, NOW() - INTERVAL '115 days', NOW());

-- Estudiantes (50) - Generados con nombres variados
INSERT INTO users (id, institution_id, is_admin, name, surname, email, password, banned, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  '11111111-1111-1111-1111-111111111111',
  false,
  (ARRAY['Mateo', 'Valentina', 'Benjamín', 'Emma', 'Lucas', 'Mía', 'Thiago', 'Isabella', 'Santiago', 'Sofía'])[1 + floor(random() * 10)],
  (ARRAY['Pérez', 'González', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Sánchez', 'García', 'Romero', 'Díaz'])[1 + floor(random() * 10)],
  'estudiante' || n || '@frba.utn.edu.ar',
  'student123',
  false,
  NOW() - (random() * INTERVAL '100 days'),
  NOW()
FROM generate_series(1, 50) AS n;

-- ================================================================
-- 3. CURSOS
-- ================================================================
INSERT INTO courses (id, institution_id, name, description, is_self_enrollment_allowed, matriculation_key, created_at, modified_at) VALUES
('cccccccc-cccc-cccc-cccc-cccccccccc01', '11111111-1111-1111-1111-111111111111', 'Programación I', 'Fundamentos de programación y algoritmos', true, 'prog1', NOW() - INTERVAL '150 days', NOW()),
('cccccccc-cccc-cccc-cccc-cccccccccc02', '11111111-1111-1111-1111-111111111111', 'Matemática', 'Álgebra y cálculo diferencial', true, 'mate1', NOW() - INTERVAL '150 days', NOW()),
('cccccccc-cccc-cccc-cccc-cccccccccc03', '11111111-1111-1111-1111-111111111111', 'Física', 'Mecánica clásica y termodinámica', true, 'fisi1', NOW() - INTERVAL '150 days', NOW()),
('cccccccc-cccc-cccc-cccc-cccccccccc04', '11111111-1111-1111-1111-111111111111', 'Química', 'Química general y orgánica', true, 'quim1', NOW() - INTERVAL '150 days', NOW()),
('cccccccc-cccc-cccc-cccc-cccccccccc05', '11111111-1111-1111-1111-111111111111', 'Inglés', 'Inglés técnico nivel intermedio', true, 'ingl1', NOW() - INTERVAL '150 days', NOW());

-- ================================================================
-- 4. USER_X_COURSE (Profesores y Estudiantes en cursos)
-- ================================================================

-- Asignar profesores a cursos (2 profesores por curso)
INSERT INTO user_x_course (id, user_id, course_id, role, banned, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  prof_id,
  course_id,
  'PROFESSOR',
  false,
  NOW() - INTERVAL '140 days',
  NOW()
FROM (
  VALUES 
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', 'cccccccc-cccc-cccc-cccc-cccccccccc01'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02', 'cccccccc-cccc-cccc-cccc-cccccccccc01'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03', 'cccccccc-cccc-cccc-cccc-cccccccccc02'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb04', 'cccccccc-cccc-cccc-cccc-cccccccccc02'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb05', 'cccccccc-cccc-cccc-cccc-cccccccccc03'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb06', 'cccccccc-cccc-cccc-cccc-cccccccccc03'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb07', 'cccccccc-cccc-cccc-cccc-cccccccccc04'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb08', 'cccccccc-cccc-cccc-cccc-cccccccccc04'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', 'cccccccc-cccc-cccc-cccc-cccccccccc05'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02', 'cccccccc-cccc-cccc-cccc-cccccccccc05')
) AS t(prof_id, course_id);

-- Asignar estudiantes a cursos (distribución variada)
INSERT INTO user_x_course (id, user_id, course_id, role, banned, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  u.id,
  c.id,
  'STUDENT',
  false,
  NOW() - (random() * INTERVAL '90 days'),
  NOW()
FROM users u
CROSS JOIN LATERAL (
  SELECT id FROM courses ORDER BY random() LIMIT (1 + floor(random() * 3))::int
) c
WHERE u.is_admin = false 
  AND u.email LIKE 'estudiante%@%'
LIMIT 200; -- Aproximadamente 40 estudiantes por curso

-- ================================================================
-- 5. ROADMAPS (3 por curso = 15 total)
-- ================================================================
INSERT INTO roadmap (id, course_id, name, description, professor_prompt, generated, enabled, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  c.id,
  'Roadmap ' || n || ' - ' || c.name,
  'Plan de estudios ' || n || ' para ' || c.name,
  'Guía al estudiante en el aprendizaje de los conceptos fundamentales',
  false,
  true,
  NOW() - (random() * INTERVAL '120 days'),
  NOW()
FROM courses c
CROSS JOIN generate_series(1, 3) AS n;

-- ================================================================
-- 6. SUBJECTS (4 por roadmap = 60 total)
-- ================================================================
INSERT INTO subject (id, roadmap_id, name, description, exam_professor_prompt, evaluator_professor_prompt, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  r.id,
  CASE 
    WHEN r.name LIKE '%Programación%' THEN (ARRAY['Variables y tipos', 'Estructuras de control', 'Funciones', 'POO'])[n]
    WHEN r.name LIKE '%Matemática%' THEN (ARRAY['Funciones', 'Derivadas', 'Integrales', 'Ecuaciones'])[n]
    WHEN r.name LIKE '%Física%' THEN (ARRAY['Cinemática', 'Dinámica', 'Energía', 'Ondas'])[n]
    WHEN r.name LIKE '%Química%' THEN (ARRAY['Estructura atómica', 'Enlaces', 'Reacciones', 'Equilibrio'])[n]
    ELSE (ARRAY['Present tenses', 'Past tenses', 'Future', 'Conditionals'])[n]
  END,
  'Contenidos fundamentales del tema',
  'Evalúa la comprensión del tema',
  'Evalúa el desempeño del estudiante',
  NOW() - (random() * INTERVAL '110 days'),
  NOW()
FROM roadmap r
CROSS JOIN generate_series(1, 4) AS n;

-- ================================================================
-- 7. STUDY MATERIALS (2 por subject = 120 total)
-- ================================================================
INSERT INTO study_material (id, roadmap_id, name, link, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  s.roadmap_id,
  'Material ' || n || ': ' || s.name,
  'https://ejemplo.com/material-' || substr(s.id::text, 1, 8),
  NOW() - (random() * INTERVAL '100 days'),
  NOW()
FROM subject s
CROSS JOIN generate_series(1, 2) AS n;

-- ================================================================
-- 8. STUDENT_X_SUBJECT (estudiantes inscritos en subjects)
-- ================================================================
INSERT INTO student_x_subject (id, student_id, subject_id, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  uxc.id,
  s.id,
  NOW() - (random() * INTERVAL '90 days'),
  NOW()
FROM user_x_course uxc
JOIN roadmap r ON uxc.course_id = r.course_id
JOIN subject s ON r.id = s.roadmap_id
WHERE uxc.role = 'STUDENT'
  AND random() < 0.4; -- 40% de los estudiantes por subject

-- ================================================================
-- 9. LEARNING PROGRESS
-- ================================================================
INSERT INTO learning_progress (id, student_x_subject_id, completition_level, justification, need_to_reforce, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  sxs.id,
  (30 + random() * 65)::int, -- Entre 30 y 95
  'El estudiante ha progresado satisfactoriamente',
  CASE 
    WHEN random() < 0.3 THEN 'Necesita reforzar algunos conceptos básicos'
    ELSE 'Buen progreso general'
  END,
  NOW() - (random() * INTERVAL '80 days'),
  NOW()
FROM student_x_subject sxs;

-- Actualizar actual_learning_progress en student_x_subject
UPDATE student_x_subject sxs
SET actual_learning_progress = (
  SELECT lp.id 
  FROM learning_progress lp 
  WHERE lp.student_x_subject_id = sxs.id 
  LIMIT 1
);

-- ================================================================
-- 10. EXAMS (2-3 por student_x_subject)
-- ================================================================
INSERT INTO exam (id, student_x_subject_id, description, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  sxs.id,
  'Examen ' || n,
  NOW() - (random() * INTERVAL '70 days'),
  NOW()
FROM student_x_subject sxs
CROSS JOIN generate_series(1, (1 + random() * 2)::int) AS n;

-- ================================================================
-- 11. EXAM QUESTIONS con scores (4 preguntas por examen)
-- ================================================================
INSERT INTO exam_question (id, exam_id, number, question, question_type, student_answer, devolution, score, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  e.id,
  n,
  'Pregunta ' || n,
  (ARRAY['MULTIPLE_CHOICE', 'WRITTEN', 'TRUE_OR_FALSE'])[1 + floor(random() * 3)],
  'Respuesta del estudiante',
  'Buen trabajo',
  (6.0 + random() * 4.0), -- Score entre 6 y 10
  e.created_at + (n || ' minutes')::interval,
  NOW()
FROM exam e
CROSS JOIN generate_series(1, 4) AS n;

-- ================================================================
-- 12. CONVERSATIONS (1 por cada 5 estudiantes en cada roadmap)
-- ================================================================
INSERT INTO conversation (id, user_id, roadmap_id, title, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  uxc.id,
  r.id,
  'Consulta sobre ' || r.name,
  NOW() - (random() * INTERVAL '60 days'),
  NOW()
FROM user_x_course uxc
JOIN roadmap r ON uxc.course_id = r.course_id
WHERE uxc.role = 'STUDENT'
  AND random() < 0.2 -- 20% de estudiantes tienen conversaciones
LIMIT 50;

-- ================================================================
-- 13. MESSAGES (5-10 mensajes por conversación)
-- ================================================================
INSERT INTO message (id, conversation_id, conversation_actor, message, created_at, modified_at)
SELECT 
  gen_random_uuid(),
  c.id,
  CASE 
    WHEN n % 2 = 1 THEN 'user'
    ELSE 'model'
  END,
  CASE 
    WHEN n % 2 = 1 THEN 'Tengo una duda sobre el tema'
    ELSE 'Te puedo ayudar con eso. Explícame mejor tu pregunta.'
  END,
  c.created_at + (n || ' hours')::interval,
  NOW()
FROM conversation c
CROSS JOIN generate_series(1, (5 + random() * 5)::int) AS n;

-- ================================================================
-- COMMIT
-- ================================================================
COMMIT;

-- ================================================================
-- VERIFICACIÓN
-- ================================================================
SELECT 'Institución' AS entidad, COUNT(*) AS total FROM institution
UNION ALL SELECT 'Usuarios', COUNT(*) FROM users
UNION ALL SELECT 'Cursos', COUNT(*) FROM courses
UNION ALL SELECT 'Profesores', COUNT(*) FROM user_x_course WHERE role = 'PROFESSOR'
UNION ALL SELECT 'Estudiantes inscritos', COUNT(*) FROM user_x_course WHERE role = 'STUDENT'
UNION ALL SELECT 'Roadmaps', COUNT(*) FROM roadmap
UNION ALL SELECT 'Subjects', COUNT(*) FROM subject
UNION ALL SELECT 'Materiales', COUNT(*) FROM study_material
UNION ALL SELECT 'Student x Subject', COUNT(*) FROM student_x_subject
UNION ALL SELECT 'Learning Progress', COUNT(*) FROM learning_progress
UNION ALL SELECT 'Exams', COUNT(*) FROM exam
UNION ALL SELECT 'Exam Questions', COUNT(*) FROM exam_question
UNION ALL SELECT 'Conversations', COUNT(*) FROM conversation
UNION ALL SELECT 'Messages', COUNT(*) FROM message;

-- Mensaje de éxito
DO $$
BEGIN
  RAISE NOTICE '✅ Datos mock del dashboard creados exitosamente!';
  RAISE NOTICE '📊 Credenciales de acceso:';
  RAISE NOTICE '   Admin: admin@frba.utn.edu.ar / admin123';
  RAISE NOTICE '🎉 Ahora puedes visualizar las métricas en el dashboard!';
END $$;


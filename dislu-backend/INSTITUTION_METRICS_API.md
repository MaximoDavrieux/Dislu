# API de Métricas Institucionales

## Endpoint: `GET /api/institution/metrics`

Este endpoint debería retornar las métricas generales de la institución para el dashboard de administración.

### Headers Requeridos

```
Authorization: Bearer <token>
```

### Respuesta Exitosa (200 OK)

```json
{
  "total_users": 450,
  "total_courses": 28,
  "total_roadmaps": 85,
  "students": {
    "total_students": 385,
    "avg_learning_progress": 67.5,
    "avg_exams_per_student": 12.3,
    "avg_score": 7.8
  },
  "professors": {
    "total_professors": 65,
    "avg_courses_per_professor": 2.4,
    "total_subjects_created": 342,
    "avg_roadmaps_per_professor": 4.2
  },
  "courses": {
    "total_courses": 28,
    "avg_professors_per_course": 2.1,
    "avg_students_per_course": 13.8,
    "avg_roadmaps_per_course": 3.0
  },
  "activity": {
    "total_conversations": 1247,
    "total_exams_taken": 4738,
    "total_study_materials": 456,
    "avg_messages_per_conversation": 8.5
  },
  "charts": {
    "activity_trend": [
      { "month": "Ene", "exams": 320, "conversations": 85, "materials": 28 },
      { "month": "Feb", "exams": 412, "conversations": 102, "materials": 35 },
      { "month": "Mar", "exams": 498, "conversations": 128, "materials": 42 },
      { "month": "Abr", "exams": 585, "conversations": 145, "materials": 51 },
      { "month": "May", "exams": 672, "conversations": 168, "materials": 58 },
      { "month": "Jun", "exams": 734, "conversations": 189, "materials": 67 }
    ],
    "learning_progress_trend": [
      { "month": "Ene", "progress": 45.2 },
      { "month": "Feb", "progress": 52.8 },
      { "month": "Mar", "progress": 58.3 },
      { "month": "Abr", "progress": 61.7 },
      { "month": "May", "progress": 65.4 },
      { "month": "Jun", "progress": 67.5 }
    ],
    "top_courses": [
      { "course": "Programación I", "students": 45, "exams": 234 },
      { "course": "Matemática", "students": 38, "exams": 198 },
      { "course": "Física", "students": 32, "exams": 176 },
      { "course": "Química", "students": 28, "exams": 145 },
      { "course": "Inglés", "students": 25, "exams": 132 }
    ]
  }
}
```

### Estructura de Datos (TypeScript)

```typescript
type InstitutionMetrics = {
  // Overview general
  total_users: number;
  total_courses: number;
  total_roadmaps: number;

  // Métricas de estudiantes
  students: {
    total_students: number;
    avg_learning_progress: number; // Porcentaje 0-100
    avg_exams_per_student: number;
    avg_score: number; // Escala del sistema (ej: 0-10)
  };

  // Métricas de profesores
  professors: {
    total_professors: number;
    avg_courses_per_professor: number;
    total_subjects_created: number;
    avg_roadmaps_per_professor: number;
  };

  // Métricas de cursos
  courses: {
    total_courses: number;
    avg_professors_per_course: number;
    avg_students_per_course: number;
    avg_roadmaps_per_course: number;
  };

  // Métricas de actividad
  activity: {
    total_conversations: number;
    total_exams_taken: number;
    total_study_materials: number;
    avg_messages_per_conversation: number;
  };

  // Datos para gráficos
  charts: {
    activity_trend: Array<{
      month: string;
      exams: number;
      conversations: number;
      materials: number;
    }>;
    learning_progress_trend: Array<{
      month: string;
      progress: number;
    }>;
    top_courses: Array<{
      course: string;
      students: number;
      exams: number;
    }>;
  };
};
```

## Queries SQL Sugeridas

### Total de Usuarios

```sql
SELECT COUNT(*) as total_users
FROM users
WHERE institution_id = $1;
```

### Total de Estudiantes

```sql
SELECT COUNT(DISTINCT user_id) as total_students
FROM user_x_course
WHERE role = 'STUDENT'
AND course_id IN (
    SELECT id FROM courses WHERE institution_id = $1
);
```

### Total de Profesores

```sql
SELECT COUNT(DISTINCT user_id) as total_professors
FROM user_x_course
WHERE role = 'PROFESSOR'
AND course_id IN (
    SELECT id FROM courses WHERE institution_id = $1
);
```

### Progreso Promedio de Estudiantes

```sql
SELECT AVG(lp.completition_level) as avg_learning_progress
FROM learning_progress lp
INNER JOIN student_x_subject sxs ON lp.id = sxs.actual_learning_progress
INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
INNER JOIN courses c ON uxc.course_id = c.id
WHERE c.institution_id = $1;
```

### Promedio de Exámenes por Estudiante

```sql
SELECT
    CAST(COUNT(e.id) AS FLOAT) / NULLIF(COUNT(DISTINCT uxc.user_id), 0) as avg_exams_per_student
FROM exam e
INNER JOIN student_x_subject sxs ON e.student_x_subject_id = sxs.id
INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
INNER JOIN courses c ON uxc.course_id = c.id
WHERE c.institution_id = $1;
```

### Score Promedio de Exámenes

```sql
SELECT AVG(eq.score) as avg_score
FROM exam_question eq
INNER JOIN exam e ON eq.exam_id = e.id
INNER JOIN student_x_subject sxs ON e.student_x_subject_id = sxs.id
INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
INNER JOIN courses c ON uxc.course_id = c.id
WHERE c.institution_id = $1
AND eq.score IS NOT NULL;
```

### Promedio de Cursos por Profesor

```sql
SELECT
    CAST(COUNT(DISTINCT uxc.course_id) AS FLOAT) / NULLIF(COUNT(DISTINCT uxc.user_id), 0) as avg_courses_per_professor
FROM user_x_course uxc
INNER JOIN courses c ON uxc.course_id = c.id
WHERE c.institution_id = $1
AND uxc.role = 'PROFESSOR';
```

### Total de Subjects Creados

```sql
SELECT COUNT(s.id) as total_subjects_created
FROM subject s
INNER JOIN roadmap r ON s.roadmap_id = r.id
INNER JOIN courses c ON r.course_id = c.id
WHERE c.institution_id = $1;
```

### Total de Conversaciones

```sql
SELECT COUNT(conv.id) as total_conversations
FROM conversation conv
INNER JOIN user_x_course uxc ON conv.user_id = uxc.id
INNER JOIN courses c ON uxc.course_id = c.id
WHERE c.institution_id = $1;
```

### Total de Materiales de Estudio

```sql
SELECT COUNT(sm.id) as total_study_materials
FROM study_material sm
INNER JOIN roadmap r ON sm.roadmap_id = r.id
INNER JOIN courses c ON r.course_id = c.id
WHERE c.institution_id = $1;
```

### Tendencia de Actividad Mensual (últimos 6 meses)

```sql
WITH months AS (
    SELECT
        DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months') + (n || ' months')::INTERVAL AS month_date
    FROM generate_series(0, 5) n
)
SELECT
    TO_CHAR(m.month_date, 'Mon') as month,
    COALESCE(COUNT(DISTINCT e.id), 0) as exams,
    COALESCE(COUNT(DISTINCT conv.id), 0) as conversations,
    COALESCE(COUNT(DISTINCT sm.id), 0) as materials
FROM months m
LEFT JOIN exam e ON DATE_TRUNC('month', e.created_at) = m.month_date
    AND e.student_x_subject_id IN (
        SELECT sxs.id FROM student_x_subject sxs
        INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
        INNER JOIN courses c ON uxc.course_id = c.id
        WHERE c.institution_id = $1
    )
LEFT JOIN conversation conv ON DATE_TRUNC('month', conv.created_at) = m.month_date
    AND conv.user_id IN (
        SELECT uxc.id FROM user_x_course uxc
        INNER JOIN courses c ON uxc.course_id = c.id
        WHERE c.institution_id = $1
    )
LEFT JOIN study_material sm ON DATE_TRUNC('month', sm.created_at) = m.month_date
    AND sm.roadmap_id IN (
        SELECT r.id FROM roadmap r
        INNER JOIN courses c ON r.course_id = c.id
        WHERE c.institution_id = $1
    )
GROUP BY m.month_date
ORDER BY m.month_date;
```

### Tendencia de Progreso de Aprendizaje (últimos 6 meses)

```sql
WITH months AS (
    SELECT
        DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months') + (n || ' months')::INTERVAL AS month_date
    FROM generate_series(0, 5) n
)
SELECT
    TO_CHAR(m.month_date, 'Mon') as month,
    COALESCE(AVG(lp.completition_level), 0) as progress
FROM months m
LEFT JOIN learning_progress lp ON DATE_TRUNC('month', lp.created_at) = m.month_date
    AND lp.student_x_subject_id IN (
        SELECT sxs.id FROM student_x_subject sxs
        INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
        INNER JOIN courses c ON uxc.course_id = c.id
        WHERE c.institution_id = $1
    )
GROUP BY m.month_date
ORDER BY m.month_date;
```

### Top 5 Cursos Más Activos

```sql
SELECT
    c.name as course,
    COUNT(DISTINCT uxc.user_id) FILTER (WHERE uxc.role = 'STUDENT') as students,
    COUNT(DISTINCT e.id) as exams
FROM courses c
LEFT JOIN user_x_course uxc ON c.id = uxc.course_id
LEFT JOIN student_x_subject sxs ON uxc.id = sxs.student_id
LEFT JOIN exam e ON sxs.id = e.student_x_subject_id
WHERE c.institution_id = $1
GROUP BY c.id, c.name
ORDER BY students DESC, exams DESC
LIMIT 5;
```

## Implementación Sugerida

1. Crear un módulo `institution_metrics` similar a `course_metrics`
2. Implementar un `InstitutionMetricsRepository` con los métodos para calcular cada métrica
3. Implementar un `InstitutionMetricsController` que maneje la lógica de negocio
4. Implementar un `InstitutionMetricsAdapter` que exponga el endpoint REST
5. Agregar el endpoint en las rutas de la API

## Errores Posibles

- **401 Unauthorized**: Usuario no autenticado
- **403 Forbidden**: Usuario no es administrador de la institución
- **404 Not Found**: No se encontraron métricas (institución no existe)
- **500 Internal Server Error**: Error al calcular las métricas

## Optimizaciones Recomendadas

1. **Caché**: Las métricas pueden ser cacheadas por 1 hora o más
2. **Vistas Materializadas**: Considerar crear vistas materializadas en PostgreSQL
3. **Índices**: Asegurar que existan índices en:
   - `users.institution_id`
   - `courses.institution_id`
   - `user_x_course.role`
   - `user_x_course.course_id`
   - `learning_progress.student_x_subject_id`

## Notas

- Todos los promedios deben ser redondeados a 1 decimal
- Los conteos deben ser números enteros
- Si no hay datos para una métrica, retornar 0
- El `avg_learning_progress` está en escala 0-100 (porcentaje)

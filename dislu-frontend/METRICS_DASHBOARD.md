# Dashboard de Métricas Institucionales

## Ubicación
`/home/institution/admin/` (pestaña "Información general")

## Implementación Actual

### Frontend ✅
- **Archivo**: `app/routes/home.institution.admin._index.tsx`
- **Estado**: Implementado con datos mockeados
- **Componentes**: 
  - Usa componentes de UI de shadcn/ui (Card, etc.)
  - Iconos de lucide-react
  - Layout responsive con grid CSS

### Estructura del Dashboard

#### 1. **Panorama General** (3 métricas principales)
- Total Usuarios
- Total Cursos  
- Total Roadmaps

#### 2. **Sección Estudiantes** (4 métricas)
- Cantidad de Estudiantes
- Progreso Promedio (con indicador de tendencia ↑)
- Exámenes por Estudiante
- Calificación Promedio (con indicador de tendencia ↑)

#### 3. **Sección Profesores** (4 métricas)
- Cantidad de Profesores
- Cursos por Profesor
- Subjects Generados
- Roadmaps por Profesor

#### 4. **Sección Cursos** (3 métricas)
- Profesores por Curso
- Estudiantes por Curso
- Roadmaps por Curso

#### 5. **Sección Actividad** (4 métricas)
- Conversaciones con IA
- Exámenes Realizados
- Materiales Subidos
- Mensajes por Conversación

## Para integrar con el Backend

### Paso 1: Implementar el endpoint en el backend
Ver archivo `dislu-backend/INSTITUTION_METRICS_API.md` para:
- Estructura de datos esperada
- Queries SQL sugeridas
- Manejo de errores

### Paso 2: Descomentar el código en el frontend

En `app/routes/home.institution.admin._index.tsx`:

```typescript
// Descomentar estas líneas (4-14):
import { LoaderFunctionArgs } from "@remix-run/node"
import { useLoaderData } from "@remix-run/react"
import { fetchInstitutionMetrics } from "~/utils/institution.server"

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await fetchInstitutionMetrics(request);
    if (!res.ok) throw { res, status: res.status };
    const metrics = await res.json();
    return { metrics };
}
```

Y en la función `InstitutionInfo` (líneas 87-88):

```typescript
// Cambiar de:
const metrics = mockMetrics // TODO: reemplazar con datos del loader

// A:
const { metrics } = useLoaderData<{ metrics: InstitutionMetrics }>()
```

### Paso 3: Descomentar la función en institution.server.ts

En `app/utils/institution.server.ts` (líneas 45-52):

```typescript
export async function fetchInstitutionMetrics(request: Request) {
	const res = await protectedFetch(request,
		'api/institution/metrics', 'GET');
	const checkedRes = await checkErrorOnFetch(res, {
		404: "No se encontraron métricas para la institución"
	});
	return checkedRes;
}
```

## Datos Mockeados Actuales

```typescript
{
    total_users: 450,
    total_courses: 28,
    total_roadmaps: 85,
    students: {
        total_students: 385,
        avg_learning_progress: 67.5,
        avg_exams_per_student: 12.3,
        avg_score: 7.8,
    },
    professors: {
        total_professors: 65,
        avg_courses_per_professor: 2.4,
        total_subjects_created: 342,
        avg_roadmaps_per_professor: 4.2,
    },
    courses: {
        total_courses: 28,
        avg_professors_per_course: 2.1,
        avg_students_per_course: 13.8,
        avg_roadmaps_per_course: 3.0,
    },
    activity: {
        total_conversations: 1247,
        total_exams_taken: 4738,
        total_study_materials: 456,
        avg_messages_per_conversation: 8.5,
    },
}
```

## Características del Dashboard

✅ **Responsive**: Se adapta a móvil, tablet y desktop
✅ **Iconos**: Cada métrica tiene un icono descriptivo
✅ **Descripciones**: Texto explicativo debajo de cada número
✅ **Tendencias**: Algunas métricas muestran flechas de tendencia
✅ **Agrupación**: Métricas organizadas por categoría
✅ **Clean Design**: Usa el sistema de diseño de shadcn/ui

## Gráficos Implementados ✅

### 1. **Gráfico de Área Apilada - Actividad Mensual**
- Muestra la evolución temporal de:
  - Exámenes generados
  - Conversaciones con IA
  - Materiales subidos
- **Tipo**: Area Chart (apilado)
- **Interactivo**: Tooltips con valores exactos

### 2. **Gráfico de Líneas - Evolución del Progreso**
- Muestra el progreso promedio de aprendizaje mes a mes
- **Tipo**: Line Chart
- **Interactivo**: Puntos clickeables, tooltips
- **Tendencia**: Permite ver la mejora en el tiempo

### 3. **Gráfico de Barras Horizontales - Top 5 Cursos**
- Ranking de los cursos más activos
- Ordenados por cantidad de estudiantes
- **Tipo**: Horizontal Bar Chart
- **Datos**: Nombre del curso y cantidad de estudiantes

### 4. **Gráfico de Dona - Distribución de Usuarios**
- Proporción estudiantes vs profesores
- **Tipo**: Pie Chart
- **Interactivo**: Labels con porcentajes
- **Leyenda**: Muestra valores absolutos debajo

## Datos Mockeados para Gráficos

### Actividad Mensual (6 meses)
```javascript
[
  { month: "Ene", exams: 320, conversations: 85, materials: 28 },
  { month: "Feb", exams: 412, conversations: 102, materials: 35 },
  { month: "Mar", exams: 498, conversations: 128, materials: 42 },
  { month: "Abr", exams: 585, conversations: 145, materials: 51 },
  { month: "May", exams: 672, conversations: 168, materials: 58 },
  { month: "Jun", exams: 734, conversations: 189, materials: 67 },
]
```

### Progreso de Aprendizaje
```javascript
[
  { month: "Ene", progress: 45.2 },
  { month: "Feb", progress: 52.8 },
  { month: "Mar", progress: 58.3 },
  { month: "Abr", progress: 61.7 },
  { month: "May", progress: 65.4 },
  { month: "Jun", progress: 67.5 },
]
```

### Top 5 Cursos
```javascript
[
  { course: "Programación I", students: 45, exams: 234 },
  { course: "Matemática", students: 38, exams: 198 },
  { course: "Física", students: 32, exams: 176 },
  { course: "Química", students: 28, exams: 145 },
  { course: "Inglés", students: 25, exams: 132 },
]
```

## Próximos Pasos (Opcionales)

1. ✅ **Gráficos**: Agregar gráficos de tendencias temporales usando recharts
2. **Filtros**: Permitir filtrar por rango de fechas
3. **Exportar**: Botón para exportar las métricas a PDF/Excel
4. **Comparación**: Comparar métricas del mes actual vs mes anterior
5. **Alertas**: Notificaciones si alguna métrica está fuera de rango esperado
6. **Drill-down**: Click en una métrica para ver más detalles
7. **Animaciones**: Agregar animaciones al cargar los gráficos

## Notas Técnicas

- Los datos se cargan en el servidor (SSR) usando el loader de Remix
- El usuario debe ser admin de la institución para acceder
- Las métricas se calculan en tiempo real (considerar caché en producción)
- No hay polling automático (refresh manual por ahora)


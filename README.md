Hergonsa Dashboard (Next.js + Firebase)

Desarrollo
- Variables de Firebase ya incluidas (proyecto `pruebas-9e15f`).
- Colecciones leídas:
  - `Dashboard_Resumenes` (diario/semanal/mensual)
  - `Actividades_Resumen`
  - `Trabajadores_Resumen`
  - `Reportes_Links` (opcional)
- Callables disponibles: `obtenerMetricasPeriodo`, `obtenerRankingProductividadTrabajadores`, etc.

Scripts
- `npm run dev`
- `npm run build && npm run start`

Seguridad
Ajusta `firestore.rules` para solo lectura de agregados desde cliente y escritura por backend.


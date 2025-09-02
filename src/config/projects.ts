/**
 * Configuración de proyectos múltiples para el dashboard
 * Este archivo define la lista de proyectos disponibles y sus metadatos
 */

export interface ProjectMeta {
  key: string;            // Clave interna única
  projectId: string;      // GCP project_id
  displayName: string;    // Nombre para mostrar
  description?: string;   // Descripción opcional
  icon?: string;          // URL o path del icono
  color?: string;         // Color tema (hex)
  bigQuery?: {
    dataset: string;      // Dataset de BigQuery
  };
}

/**
 * Catálogo de proyectos disponibles
 */
export const projectCatalog: ProjectMeta[] = [
  { 
    key: 'main', 
    projectId: 'pruebas-9e15f', 
    displayName: 'Proyecto Principal',
    description: 'Proyecto original por defecto',
    color: '#4f46e5', // indigo-600
    bigQuery: { dataset: 'dataset_pruebas' } 
  },
  // Alma Mater proyecto
  { 
    key: 'almamater', 
    projectId: 'alma-mater-55dd4', 
    displayName: 'Alma Mater', 
    description: 'Proyecto Alma Mater',
    color: '#0891b2', // cyan-600
    // Definir dataset cuando esté disponible
    // bigQuery: { dataset: 'dataset_almamater' } 
  },
  // Añadir más proyectos aquí
];

/**
 * Proyecto por defecto (compatibilidad con código existente)
 */
export const DEFAULT_PROJECT_KEY = projectCatalog[0].key;

/**
 * Índice de proyectos por clave para acceso rápido
 */
export const projectIndex: Record<string, ProjectMeta> =
  Object.fromEntries(projectCatalog.map(p => [p.key, p]));

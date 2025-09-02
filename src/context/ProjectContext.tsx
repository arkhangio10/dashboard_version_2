"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { projectCatalog, DEFAULT_PROJECT_KEY, ProjectMeta } from '../config/projects';

interface ProjectContextType {
  projectKey: string;
  setProjectKey: (key: string) => void;
  projectCatalog: ProjectMeta[];
  currentProject: ProjectMeta | null;
  allowedProjects: ProjectMeta[];
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'dashboard_selected_project';

export const ProjectProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  // Estado para la clave del proyecto seleccionado
  const [projectKey, setProjectKey] = useState<string>(DEFAULT_PROJECT_KEY);
  
  // Estado para proyectos a los que tiene acceso el usuario
  const [allowedProjects, setAllowedProjects] = useState<ProjectMeta[]>(projectCatalog);
  
  // Proyecto actual basado en la clave seleccionada
  const currentProject = projectCatalog.find(p => p.key === projectKey) || null;
  
  // Cargar la selección guardada en localStorage al iniciar
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedKey && projectCatalog.some(p => p.key === savedKey)) {
        setProjectKey(savedKey);
      }
    } catch (e) {
      console.warn('Error cargando preferencia de proyecto:', e);
    }
  }, []);
  
  // Guardar la selección en localStorage cuando cambia
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, projectKey);
    } catch (e) {
      console.warn('Error guardando preferencia de proyecto:', e);
    }
  }, [projectKey]);
  
  // TODO: En un futuro, implementar carga de proyectos permitidos desde backend
  // useEffect(() => {
  //   if (user) {
  //     fetchUserAllowedProjects(user.uid)
  //       .then(projects => setAllowedProjects(projects))
  //       .catch(console.error);
  //   }
  // }, [user]);
  
  // Cambiar proyecto solo si está permitido
  const handleSetProject = (key: string) => {
    const project = projectCatalog.find(p => p.key === key);
    if (!project) {
      console.error(`Proyecto no encontrado: ${key}`);
      return;
    }
    
    // Comprobar si el usuario tiene permiso para este proyecto
    if (!allowedProjects.some(p => p.key === key)) {
      console.error(`Sin acceso al proyecto: ${key}`);
      return;
    }
    
    setProjectKey(key);
  };
  
  return (
    <ProjectContext.Provider 
      value={{
        projectKey,
        setProjectKey: handleSetProject,
        projectCatalog,
        currentProject,
        allowedProjects
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject debe usarse dentro de un ProjectProvider');
  }
  return context;
}

"use client";

import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { ProjectMeta } from '../../config/projects';

interface ProjectSelectorProps {
  className?: string;
}

export default function ProjectSelector({ className = '' }: ProjectSelectorProps) {
  const { projectKey, setProjectKey, allowedProjects, currentProject } = useProject();
  const [isOpen, setIsOpen] = useState(false);

  // Función para cambiar de proyecto
  const handleProjectChange = (key: string) => {
    setProjectKey(key);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Botón selector con proyecto actual */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center px-3 py-2 text-sm font-medium bg-white rounded-md border border-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {currentProject?.icon && (
          <img 
            src={currentProject.icon} 
            alt="" 
            className="h-5 w-5 mr-2 rounded-full" 
          />
        )}
        <span>{currentProject?.displayName || 'Seleccionar proyecto'}</span>
        <svg 
          className="ml-2 h-5 w-5 text-gray-400" 
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 20 20" 
          fill="currentColor" 
          aria-hidden="true"
        >
          <path 
            fillRule="evenodd" 
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" 
            clipRule="evenodd" 
          />
        </svg>
      </button>

      {/* Menú desplegable con proyectos */}
      {isOpen && (
        <div 
          className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 focus:outline-none z-10" 
          role="menu" 
          aria-orientation="vertical" 
          aria-labelledby="project-menu"
        >
          <div className="py-1">
            {allowedProjects.map((project: ProjectMeta) => (
              <button
                key={project.key}
                onClick={() => handleProjectChange(project.key)}
                className={`
                  w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center
                  ${project.key === projectKey ? 'bg-gray-50 text-indigo-600' : 'text-gray-700'}
                `}
                role="menuitem"
              >
                {project.icon && (
                  <img 
                    src={project.icon} 
                    alt="" 
                    className="h-5 w-5 mr-3 rounded-full" 
                  />
                )}
                <span>{project.displayName}</span>
                {project.key === projectKey && (
                  <svg 
                    className="ml-2 h-5 w-5 text-indigo-500" 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

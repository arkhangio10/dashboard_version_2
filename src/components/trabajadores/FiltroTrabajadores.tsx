"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useTrabajadores } from '@/context/TrabajadoresContext';

const FiltroTrabajadores: React.FC = () => {
  const { filtros, aplicarFiltros, recargarDatos, loading } = useTrabajadores();
  const [inicio, setInicio] = useState(filtros.fechaInicio);
  const [fin, setFin] = useState(filtros.fechaFin);
  const [tipoVista, setTipoVista] = useState(filtros.tipoVista || 'diario');
  const [reloading, setReloading] = useState(false);

  useEffect(() => { 
    setInicio(filtros.fechaInicio); 
    setFin(filtros.fechaFin); 
    setTipoVista(filtros.tipoVista||'diario'); 
  }, [filtros]);

  const format = (d: Date) => d.toISOString().slice(0,10);

  const calcularRango = useCallback((base: Date, tv: string): { ini:string; fin:string } => {
    const d = new Date(base);
    
    if (tv === 'diario') {
      const fechaStr = d.toISOString().slice(0, 10);
      return { ini: fechaStr, fin: fechaStr };
    }
    
    if (tv === 'semanal') {
      const day = d.getDay(); // 0 domingo
      const diff = (day === 0 ? -6 : 1 - day); // mover a lunes
      const lunes = new Date(d); 
      lunes.setDate(d.getDate() + diff);
      const domingo = new Date(lunes); 
      domingo.setDate(lunes.getDate() + 6);
      return { ini: format(lunes), fin: format(domingo) };
    }
    
    if (tv === 'mensual') {
      const primero = new Date(d.getFullYear(), d.getMonth(), 1);
      const ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      return { ini: format(primero), fin: format(ultimo) };
    }
    
    // rango manual: mantener lo que hay
    return { ini: inicio, fin: fin };
  }, [inicio, fin]);

  // Ajustar fechas automáticamente al cambiar tipo vista (excepto rango manual)
  function onChangeTipoVista(tv: string) {
    setTipoVista(tv as any);
    
    if (tv !== 'rango') {
      const base = new Date(inicio + 'T00:00:00'); // Forzar zona horaria local
      const { ini, fin } = calcularRango(base, tv);
      setInicio(ini); 
      setFin(fin);
      aplicarFiltros({ tipoVista: tv as any, fechaInicio: ini, fechaFin: fin });
    } else {
      aplicarFiltros({ tipoVista: tv as any });
    }
  }

  function moverPeriodo(delta: number) {
    const fechaActual = new Date(inicio + 'T00:00:00'); // Forzar zona horaria local
    fechaActual.setDate(fechaActual.getDate() + delta);
    
    const nuevaFecha = fechaActual.toISOString().slice(0, 10);
    
    // Verificar límites: no ir al futuro en vista diaria
    if (tipoVista === 'diario' && delta > 0) {
      const hoy = new Date().toISOString().slice(0, 10);
      if (nuevaFecha > hoy) {
        console.log(`No se puede avanzar al futuro: ${nuevaFecha} > ${hoy}`);
        return;
      }
    }
    
    console.log(`Moviendo de ${inicio} a ${nuevaFecha} (delta: ${delta})`);
    
    // Calcular el rango basado en la nueva fecha
    const { ini, fin: f2 } = calcularRango(fechaActual, tipoVista);
    
    setInicio(ini); 
    setFin(f2);
    aplicarFiltros({ fechaInicio: ini, fechaFin: f2 });
  }

  function aplicarManual() {
    aplicarFiltros({ fechaInicio: inicio, fechaFin: fin, tipoVista });
    // No llamar a recargarDatos aquí, ya se ejecutará por el useEffect en el contexto
  }
  
  // Etiqueta legible del periodo actual
  const periodoLabel = (() => {
    if (tipoVista === 'diario') return inicio;
    if (tipoVista === 'semanal') return `${inicio} → ${fin}`;
    
    if (tipoVista === 'mensual') {
      // Para vista mensual, ver si es el mes actual y marcarlo como parcial
      const hoy = new Date();
      const mesHoy = hoy.getFullYear() * 12 + hoy.getMonth();
      
      const year = parseInt(inicio.slice(0, 4));
      const month = parseInt(inicio.slice(5, 7)) - 1;
      const mesFiltro = year * 12 + month;
      
      if (mesFiltro === mesHoy) {
        // Es el mes actual, marcar como parcial
        return `${inicio.slice(0,7)} (Parcial)`;
      }
      return inicio.slice(0,7); // YYYY-MM
    }
    
    if (tipoVista === 'rango') return `${inicio} → ${fin}`;
    return '';
  })();

  // Control de deshabilitado para botón avanzar (no permitir futuro)
  const disableForward = (() => {
    if (tipoVista === 'rango') return false;
    
    const hoy = new Date().toISOString().slice(0, 10);
    
    if (tipoVista === 'diario') {
      // En vista diaria, deshabilitar si ya estamos en hoy
      return inicio >= hoy;
    }
    
    if (tipoVista === 'mensual') {
      const hoyDate = new Date();
      const mesActual = hoyDate.getFullYear() * 12 + hoyDate.getMonth();
      
      const inicioDate = new Date(inicio + 'T00:00:00');
      const mesInicio = inicioDate.getFullYear() * 12 + inicioDate.getMonth();
      
      return mesInicio >= mesActual;
    }
    
    if (tipoVista === 'semanal') {
      const inicioSiguienteSemana = new Date(inicio + 'T00:00:00');
      inicioSiguienteSemana.setDate(inicioSiguienteSemana.getDate() + 7);
      
      return inicioSiguienteSemana.toISOString().slice(0, 10) > hoy;
    }
    
    return false;
  })();

  return (
    <div className="bg-gray-50 rounded-lg shadow-md p-4 border border-gray-300 flex flex-col md:flex-row md:items-end gap-4 mb-6">
      <div className="flex flex-col gap-1 min-w-[140px]">
        <label className="text-xs text-gray-700 font-medium">Vista (Trabajadores)</label>
        <select 
          value={tipoVista} 
          onChange={e=>onChangeTipoVista(e.target.value)} 
          className="border rounded-md px-2 py-1 text-sm bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="diario">Diario</option>
          <option value="semanal">Semanal</option>
          <option value="mensual">Mensual</option>
          <option value="rango">Rango Manual</option>
        </select>
      </div>
      
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-700 font-medium">Desde</label>
        <input 
          disabled={tipoVista!=='rango'} 
          type="date" 
          value={inicio} 
          onChange={e=>setInicio(e.target.value)} 
          className="border rounded-md px-2 py-1 text-sm bg-white disabled:bg-gray-100" 
        />
      </div>
      
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-700 font-medium">Hasta</label>
        <input 
          disabled={tipoVista!=='rango'} 
          type="date" 
          value={fin} 
          onChange={e=>setFin(e.target.value)} 
          className="border rounded-md px-2 py-1 text-sm bg-white disabled:bg-gray-100" 
        />
      </div>
      
      <div className="flex gap-2 items-center mt-2 md:mt-0">
        <button 
          onClick={()=>moverPeriodo(-1)} 
          className="px-2 py-1.5 text-sm rounded-md border bg-white hover:bg-gray-100"
        >◀</button>
        <button 
          onClick={()=>!disableForward && moverPeriodo(1)} 
          disabled={disableForward} 
          className={`px-2 py-1.5 text-sm rounded-md border bg-white ${disableForward ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-100'}`}
        >▶</button>
      </div>
      
      <div className="flex flex-col gap-1 min-w-[140px]">
        <label className="text-xs text-gray-700 font-medium">Periodo</label>
        <div 
          className="text-xs px-2 py-1 rounded-md border bg-white font-mono" 
          title={periodoLabel}
        >{periodoLabel}</div>
      </div>
      
      {tipoVista==='rango' && 
        <button 
          onClick={aplicarManual} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm shadow"
        >Aplicar</button>
      }
      
      <div className="flex gap-2">
        <button 
          onClick={async () => {
            // Limpiar todo el caché relacionado con trabajadores
            if (typeof window !== 'undefined') {
              Object.keys(localStorage).forEach(k => {
                if (k.startsWith('trabajadores:')) localStorage.removeItem(k);
              });
            }
            
            setReloading(true);
            try {
              // Forzar recarga completa
              await recargarDatos();
            } finally {
              setTimeout(() => setReloading(false), 500);
            }
          }} 
          disabled={loading || reloading}
          className={`${loading || reloading ? 'bg-gray-500' : 'bg-green-600 hover:bg-green-700'} text-white px-4 py-2 rounded-md text-sm shadow flex items-center gap-1`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${loading || reloading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {loading || reloading ? 'Actualizando...' : 'Recargar'}
        </button>
        
        {/* Botón de debug para verificar estado actual */}
        <button 
          onClick={() => {
            const hoy = new Date();
            const hoyStr = hoy.toISOString().slice(0, 10);
            
            // Mostrar información relevante para debug
            console.log('=== INFORMACIÓN DE DEBUG ===');
            console.log(`Fecha actual sistema: ${hoyStr}`);
            console.log(`Vista actual: ${tipoVista}`);
            console.log(`Rango fechas: ${inicio} - ${fin}`);
            console.log(`Botón avanzar deshabilitado: ${disableForward}`);
            
            // Si estamos en vista diaria, mostrar detalles específicos
            if (tipoVista === 'diario') {
              const inicioParts = inicio.split('-');
              const year = parseInt(inicioParts[0]);
              const month = parseInt(inicioParts[1]) - 1;
              const day = parseInt(inicioParts[2]);
              
              const fechaBase = new Date(year, month, day);
              const diaAnterior = new Date(fechaBase);
              diaAnterior.setDate(fechaBase.getDate() - 1);
              
              const diaSiguiente = new Date(fechaBase);
              diaSiguiente.setDate(fechaBase.getDate() + 1);
              
              console.log(`Día actual: ${fechaBase.toISOString().slice(0, 10)}`);
              console.log(`Día anterior: ${diaAnterior.toISOString().slice(0, 10)}`);
              console.log(`Día siguiente: ${diaSiguiente.toISOString().slice(0, 10)}`);
            }
            
            alert('Información de debug enviada a la consola');
          }}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm shadow"
        >
          Debug
        </button>
      </div>
    </div>
  );
};

export default FiltroTrabajadores;

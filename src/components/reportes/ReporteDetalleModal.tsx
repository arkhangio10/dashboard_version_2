"use client";
import React from 'react';

type DetalleActividad = {
  actividad?: string;
  metrados?: string | number;
  metrado?: string | number;
  valorTotal?: number;
  causas?: string;
  comentarios?: string;
};

type DetalleMO = {
  trabajador?: string;
  categoria?: string;
  dni?: string;
  especificacion?: string;
  totalHoras?: number;
  costoMO?: number;
  horasArray?: string[];
  item?: number | string;
  observacion?: string;
};

export interface ReporteDetalleData {
  id: string;
  elaboradoPor: string;
  fecha: string;
  bloque: string;
  // estado y error campos eliminados según requerimiento
  enlaceDrive?: string;
  enlaceCarpeta?: string;
  spreadsheetUrl?: string;
  totalValorizado?: number;
  totalTrabajadores?: number;
  totalActividades?: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  reporte?: ReporteDetalleData;
  actividades?: DetalleActividad[];
  manoObra?: DetalleMO[];
  onReprocesar?: (id: string) => void;
}

const ReporteDetalleModal: React.FC<Props> = ({ open, onClose, reporte, actividades = [], manoObra = [], onReprocesar }) => {
  if (!open || !reporte) return null;

  const fmtMoney = (n?: number) => (n ?? 0).toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-5xl max-h-[90vh] overflow-auto rounded-lg shadow-lg border">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Detalles del Reporte</h3>
          <div className="flex gap-2">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1.5 rounded"
              onClick={() => onReprocesar && onReprocesar(reporte.id)}
            >
              Reprocesar Reporte
            </button>
            <button className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm px-3 py-1.5 rounded" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded p-3">
            <h4 className="font-medium mb-2">Información General</h4>
            <div className="text-sm space-y-1">
              <div><span className="font-semibold">ID:</span> {reporte.id}</div>
              <div><span className="font-semibold">Fecha:</span> {reporte.fecha}</div>
              <div><span className="font-semibold">Elaborado por:</span> {reporte.elaboradoPor}</div>
              <div><span className="font-semibold">Bloque:</span> {reporte.bloque}</div>
              {/* Estado y error eliminados según requerimiento */}
              <div className="flex gap-2 pt-1">
                {reporte.spreadsheetUrl && (
                  <a className="text-green-700 underline" href={reporte.spreadsheetUrl} target="_blank" rel="noreferrer">Ver Sheet</a>
                )}
                {reporte.enlaceDrive && (
                  <a className="text-blue-700 underline" href={reporte.enlaceDrive} target="_blank" rel="noreferrer">Ver Drive</a>
                )}
                {reporte.enlaceCarpeta && (
                  <a className="text-yellow-700 underline" href={reporte.enlaceCarpeta} target="_blank" rel="noreferrer">Ver Carpeta</a>
                )}
              </div>
            </div>
          </div>
          <div className="border rounded p-3">
            <h4 className="font-medium mb-2">Resumen Financiero y Laboral</h4>
            <div className="text-sm space-y-1">
              <div><span className="font-semibold">Actividades:</span> {reporte.totalActividades ?? actividades.length}</div>
              <div><span className="font-semibold">Trabajadores:</span> {reporte.totalTrabajadores ?? manoObra.length}</div>
              <div><span className="font-semibold">Costo MO:</span> {fmtMoney(manoObra.reduce((s, x) => s + (x.costoMO || 0), 0))}</div>
              <div><span className="font-semibold">Valor Metrado:</span> {fmtMoney(actividades.reduce((s, x) => s + (x.valorTotal || 0), 0))}</div>
              <div><span className="font-semibold">Ganancia:</span> {fmtMoney((actividades.reduce((s, x) => s + (x.valorTotal || 0), 0)) - (manoObra.reduce((s, x) => s + (x.costoMO || 0), 0)))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <h4 className="font-medium mb-2">Actividades Detalladas</h4>
          <div className="overflow-auto border rounded">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">N°</th>
                  <th className="px-3 py-2 text-left">Actividad</th>
                  <th className="px-3 py-2 text-left">Ubicación</th>
                  <th className="px-3 py-2 text-left">Metrado</th>
                  <th className="px-3 py-2 text-right">Valor Total</th>
                  <th className="px-3 py-2 text-left">Causas de No Cumplimiento</th>
                  <th className="px-3 py-2 text-left">Comentarios</th>
                </tr>
              </thead>
              <tbody>
        {actividades.map((a: any, idx) => (
                  <tr key={idx} className="odd:bg-white even:bg-gray-50">
                    <td className="px-3 py-2 text-sm text-gray-600">{a.numero || (idx + 1)}</td>
                    <td className="px-3 py-2">{a.actividad}</td>
                    <td className="px-3 py-2 text-sm text-gray-600">{a.ubicacion || '-'}</td>
                    <td className="px-3 py-2">
                      <span className="font-medium">{(a.metrado ?? a.metrados) as any}</span>
                      {a.unidad ? <span className="text-gray-500 ml-1">{a.unidad}</span> : ''}
                      {a.metradoP ? <span className="text-xs text-gray-500 ml-1">(Plan: {a.metradoP})</span> : ''}
                    </td>
                    <td className="px-3 py-2 text-right">{fmtMoney(a.valorTotal as number)}</td>
                    <td className="px-3 py-2">{a.causas || 'N/A'}</td>
                    <td className="px-3 py-2">{a.comentarios}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-4">
          <h4 className="font-medium mb-2">Mano de Obra Detallada</h4>
          <div className="overflow-auto border rounded">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">N°</th>
                  <th className="px-3 py-2 text-left">Trabajador</th>
                  <th className="px-3 py-2 text-left">DNI</th>
                  <th className="px-3 py-2 text-left">Categoría</th>
                  <th className="px-3 py-2 text-left">Especificación</th>
                  <th className="px-3 py-2 text-right">Horas</th>
                  <th className="px-3 py-2 text-right">Costo MO</th>
                  <th className="px-3 py-2 text-left">Observación</th>
                </tr>
              </thead>
              <tbody>
                {manoObra.map((m, idx) => (
                  <tr key={idx} className="odd:bg-white even:bg-gray-50">
                    <td className="px-3 py-2 text-sm text-gray-600">{m.item || (idx + 1)}</td>
                    <td className="px-3 py-2 font-medium">{m.trabajador}</td>
                    <td className="px-3 py-2 text-sm">{m.dni || '-'}</td>
                    <td className="px-3 py-2">{m.categoria}</td>
                    <td className="px-3 py-2 text-sm text-gray-700">{m.especificacion || '-'}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="font-medium">{typeof m.totalHoras === 'number' ? m.totalHoras.toFixed(1) : m.totalHoras || '0.0'}</span>
                      {m.horasArray && m.horasArray.length > 0 && (
                        <span className="text-xs text-gray-500 ml-1">
                          ({m.horasArray.join(', ')})
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-medium">
                      {fmtMoney(m.costoMO)}
                    </td>
                    <td className="px-3 py-2">{m.observacion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReporteDetalleModal;

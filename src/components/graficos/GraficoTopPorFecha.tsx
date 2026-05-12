import { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { dashboardService } from '../../services/dashboardService';
import type { FechaOption, ProductoData } from '../../types/dashboard';

export function GraficoTopPorFecha({ fechas }: { fechas: FechaOption[] }) {
  const [fechaSel, setFechaSel] = useState(fechas[0]?.fecha || "");
  const [data, setData] = useState<ProductoData[]>([]);

  useEffect(() => {
    if (fechaSel) {
      dashboardService.getTopProductosPorFecha(fechaSel).then(setData);
    }
  }, [fechaSel]);

  const chartData = {
    labels: data.map(p => p.nombre),
    datasets: [{
      label: 'Ganancia',
      data: data.map(p => p.ganancia),
      backgroundColor: [
        "rgba(75, 192, 192, 0.6)",
        "rgba(153, 102, 255, 0.6)",
        "rgba(255, 99, 132, 0.6)",
        "rgba(54, 162, 235, 0.6)",
        "rgba(255, 206, 86, 0.6)",
      ],
      borderRadius: 5
    }]
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px] flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-black text-gray-400 uppercase">Top Ganancia por Día</h3>
        <select 
          value={fechaSel} 
          onChange={(e) => setFechaSel(e.target.value)}
          className="text-xs border-gray-200 rounded-lg focus:ring-violet-500 focus:border-violet-500 p-1 bg-gray-50 font-medium"
        >
          {fechas.map(f => (
            <option key={f.fecha} value={f.fecha}>
              {new Date(f.fecha).toLocaleDateString('es-PE')}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <Bar data={chartData} options={{ indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
      </div>
    </div>
  );
}
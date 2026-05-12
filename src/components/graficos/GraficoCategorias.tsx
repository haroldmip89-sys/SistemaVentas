import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import type { CategoriaData } from '../../types/dashboard';

ChartJS.register(ArcElement, Tooltip, Legend);

export function GraficoCategorias({ data }: { data: CategoriaData[] }) {
  const chartData = {
    labels: data.map(c => c.categoria),
    datasets: [{
      data: data.map(c => c.totalVentas),
      backgroundColor: ['#8b5cf6', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'],
      borderWidth: 2,
      borderColor: '#ffffff',
    }]
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px] flex flex-col">
      <h3 className="text-sm font-black text-gray-400 uppercase mb-4">Ventas por Categoría</h3>
      <div className="flex-1 flex items-center justify-center">
        <Pie data={chartData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
      </div>
    </div>
  );
}
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
  type ChartData
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { ProductoData } from '../../types/dashboard';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);



interface Props {
  data: ProductoData[];
  title: string;
  metric: 'ganancia' | 'rentabilidad';
  color: string;
}

export function GraficoTopProductos({ data, title, metric, color }: Props) {
  
  const chartData: ChartData<'bar'> = {
    labels: data.map(p => p.nombre),
    datasets: [
      {
        label: metric === 'ganancia' ? 'Ganancia (S/)' : 'Rentabilidad (%)',
        data: data.map(p => p[metric]),
        backgroundColor: color,
        borderRadius: 5,
        barThickness: 25,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y' as const, // ESTO LO HACE HORIZONTAL
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }, // Ocultamos leyenda para limpiar espacio
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.x ?? 0;
            return metric === 'ganancia' ? ` S/ ${value.toFixed(2)}` : ` ${value}%`;
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { display: false },
        ticks: {
          callback: (value) => metric === 'ganancia' ? `S/ ${value}` : `${value}%`
        }
      },
      y: {
        grid: { display: false },
        ticks: {
          font: { weight: 'bold' }
        }
      }
    },
    layout: {
        padding: { right: 30 } // Espacio para que no se corte el eje X al final
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[350px] flex flex-col">
      <h3 className="text-sm font-black text-gray-400 uppercase mb-4">{title}</h3>
      <div className="flex-1">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
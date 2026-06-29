import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarController,
  LineController,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
  type ChartData
} from 'chart.js';
import { Chart } from 'react-chartjs-2';

// Registramos los componentes necesarios de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarController,
  LineController,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface DataDia {
  dia: string;
  totalVentas: number;
  ganancia: number;
  margen: number;
}

interface Props {
  data: DataDia[];
}

export function GraficoVentasGanancias({ data }: Props) {
  
  // Ordenar por fecha por si el backend los manda desordenados
  const dataOrdenada = [...data].sort((a, b) => 
    new Date(a.dia).getTime() - new Date(b.dia).getTime()
  );

  // Formatear fechas para el eje X (Ej: "06 May")
  const labels = dataOrdenada.map(item => {
    const date = new Date(item.dia);
    return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
  });

  const chartData: ChartData<'bar' | 'line'> = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Ganancia (S/)',
        data: dataOrdenada.map(item => item.ganancia),
        borderColor: '#10b981', // Esmeralda
        backgroundColor: '#10b981',
        borderWidth: 3,
        tension: 0.3, // Curvatura de la línea
        pointRadius: 4,
        yAxisID: 'y1', // Eje derecho
      },
      {
        type: 'bar' as const,
        label: 'Total Ventas (S/)',
        data: dataOrdenada.map(item => item.totalVentas),
        backgroundColor: 'rgba(139, 92, 246, 0.6)', // Violeta con transparencia
        borderColor: '#8b5cf6',
        barPercentage: 0.6,
        borderWidth: 1,
        borderRadius: 8,
        yAxisID: 'y', // Eje izquierdo
      },
    ],
  };

  const options: ChartOptions<'bar' | 'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
    padding: {
      bottom: 20, // Espacio extra para que los labels del eje X no choquen con el borde
      left: 5,
      right: 5,
      top: 0
    }
  },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { usePointStyle: true, font: { weight: 'bold' } }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: { display: true, text: 'Ventas (S/)' },
        beginAtZero: true,
        grid: { drawOnChartArea: true }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: { display: true, text: 'Ganancia (S/)' },
        beginAtZero: true,
        // Evita que las mallas se crucen y se vea sucio
        grid: { drawOnChartArea: false },
      },
    },
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px]">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Evolución de los últimos 7 días</h3>
      <div className="h-full">
        <Chart type='bar' data={chartData} options={options} />
      </div>
    </div>
  );
}
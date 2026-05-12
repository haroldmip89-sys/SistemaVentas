import { useEffect, useState } from "react";
import { dashboardService } from "../services/dashboardService";
import type { CategoriaData, DashboardKpis, FechaOption, ProductoData } from "../types/dashboard";
import { KpiCard } from "../components/KpiCard"; // Tu componente
import type { VentaGananciaDia } from "../types/dashboard";
import { GraficoVentasGanancias } from "../components/graficos/GraficoVentasGanancias";
import { GraficoTopProductos } from "../components/graficos/GraficoTopProductos";
import { GraficoTopPorFecha } from "../components/graficos/GraficoTopPorFecha";
import { GraficoCategorias } from "../components/graficos/GraficoCategorias";
import { exportDashboardToExcel } from "../utils/exportExcel";

export function Dashboard() {
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [dataGrafico, setDataGrafico] = useState<VentaGananciaDia[]>([]);
  const [topProductos, setTopProductos] = useState<ProductoData[]>([]);
  const [categorias, setCategorias] = useState<CategoriaData[]>([]);
  const [fechas, setFechas] = useState<FechaOption[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarDashboard = async () => {
    try {
      const [dataKpis, dataVentas, dataTopProductos, dataCategorias, dataFechas] = await Promise.all([
        //agregar las funciones para renderizar los graficos
        dashboardService.getKpis(7),
        dashboardService.getVentasVsGanancias(7),
        dashboardService.getTopProductos(30),
        dashboardService.getCategorias(),
        dashboardService.getFechasDisponibles()
      ]);
      setKpis(dataKpis);
      setDataGrafico(dataVentas);
      setTopProductos(dataTopProductos);
      setCategorias(dataCategorias);
      setFechas(dataFechas);
    } catch (error) {
      console.error("Error al cargar KPIs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  // Dentro de Dashboard.tsx
  const handleExportTotal = () => {
    if (!kpis || !dataGrafico || !topProductos) return;

    const reporteMasivo = [
      {
        name: 'Resumen General',
        data: [
          { 'Métrica': 'Total Ventas', 'Valor': kpis.totalVentas },
          { 'Métrica': 'Cantidad Ventas', 'Valor': kpis.cantidadVentas },
          { 'Métrica': 'Rentabilidad Promedio', 'Valor': `${kpis.rentabilidad}%` },
          { 'Métrica': 'Ticket Promedio', 'Valor': kpis.ticketPromedio },
        ]
      },
      {
        name: 'Ventas Diarias',
        data: dataGrafico.map(v => ({
          'Fecha': new Date(v.dia).toLocaleDateString('es-PE'),
          'Total Ventas (S/)': v.totalVentas,
          'Ganancia (S/)': v.ganancia,
          'Margen (%)': v.margen
        }))
      },
      {
        name: 'Top Productos (30 días)',
        data: topProductos.map(p => ({
          'Producto': p.nombre,
          'Ingresos': p.ingresos,
          'Ganancia': p.ganancia,
          'Vendidos': p.totalVendido,
          'Rentabilidad': `${p.rentabilidad}%`
        }))
      },
      {
        name: 'Categorías',
        data: categorias.map(c => ({
          'Categoría': c.categoria,
          'Ventas Totales': c.totalVentas
        }))
      }
    ];

    exportDashboardToExcel(reporteMasivo, `Reporte_Ventas_${new Date().toISOString().split('T')[0]}`);
  };

  if (loading) return <div className="p-10 text-center font-bold text-violet-600 animate-pulse">Cargando Dashboard...</div>;
  if (!kpis) return <div className="p-10 text-center">No hay datos disponibles</div>;

  // Helper para formatear moneda
  const money = (val: number) => `S/ ${val.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tighter ">
              Dashboard Overview
            </h2>
            <p className="text-gray-600">Graficas y KPIs del Negocio</p>
          </div>
          <button
            onClick={handleExportTotal}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-200"
          >
            <svg className="w-5 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar Reporte Completo
          </button>
        </div>

        {/* Grid de 4 columnas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">

          {/* FILA 1 */}
          <KpiCard
            label="Total Ventas"
            value={money(kpis.totalVentas)}
            color="green"
          />
          <KpiCard
            label="Ventas Hoy"
            value={money(kpis.ventasHoy)}
            color="blue"
          />

          <KpiCard
            label="Total Pendiente"
            value={money(kpis.totalPendiente)}
            color="yellow"
          />
          <KpiCard
            label="Ticket Promedio"
            value={money(kpis.ticketPromedio)}
            color="gray"
          />

          {/* FILA 2 */}
          <KpiCard
            label="Cantidad Ventas"
            value={kpis.cantidadVentas}
            color="green"
          />

          <KpiCard
            label="Cant. Ventas Hoy"
            value={kpis.cantidadVentasHoy}
            color="blue"
          />
          <KpiCard
            label="Cant. Pendiente"
            value={kpis.cantidadPendiente}
            color="red"
          />
          <KpiCard
            label="Rentabilidad"
            value={`${kpis.rentabilidad}%`}
            color="purple"
          />

        </div>
        {/* Gráfico Principal */}
        <div className="grid grid-cols-1">
          <GraficoVentasGanancias data={dataGrafico} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GraficoTopProductos
            data={topProductos}
            title="Top Ganancia por Producto"
            metric="ganancia"
            color="#3b82f6" // Azul
          />
          <GraficoTopProductos
            data={topProductos}
            title="Productos más Rentables"
            metric="rentabilidad"
            color="#f59e0b" // Ámbar/Naranja
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Pie */}
          <GraficoCategorias data={categorias} />

          {/* Gráfico de Barras con Select */}
          <GraficoTopPorFecha fechas={fechas} />
        </div>

      </div>
    </>
  );
}
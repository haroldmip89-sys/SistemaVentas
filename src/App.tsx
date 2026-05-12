// import { useState } from 'react'
import './App.css'
import { Routes, Route } from 'react-router-dom'
import { Login } from './pages/Login.tsx'
import { Home } from './pages/Home.tsx'
import { Productos } from './pages/Productos.tsx'
import { MainLayout } from './components/MainLayout.tsx'
import { Movimientos } from './pages/Movimientos.tsx'
import { Categorias } from './pages/Categorias.tsx'
import { Marcas } from './pages/Marcas.tsx'
import { NuevaVenta } from './pages/NuevaVenta.tsx'
import { ResumenVenta } from './pages/ResumenVenta.tsx'
import { HistorialCompras } from './pages/HistorialCompras.tsx'
import { HistorialVentas } from './pages/HistorialVentas.tsx'
import { NuevaCompra } from './pages/NuevaCompra.tsx'
import { ResumenCompra } from './pages/ResumenCompra.tsx'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { RegistroPago } from './pages/RegistroPago.tsx'
import { Proveedores } from './pages/Proveedores.tsx'
import { Dashboard } from './pages/Dashboard.tsx'
import { NoPermission } from './pages/NoPermission.tsx'

export function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        {/* Rutas privadas con Layout */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path='/no-permission' element={<NoPermission />} />
          <Route path="/home" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'INVENTARIO']} />}>
            <Route path="/productos" element={<Productos />} />
            <Route path="/movimientos" element={<Movimientos />} />
            <Route path="/categorias" element={<Categorias />} />
            <Route path="/marcas" element={<Marcas />} />
            <Route path="/proveedores" element={<Proveedores />} />
            <Route path="/nueva-compra" element={<NuevaCompra />} />
            <Route path="/resumen-compra" element={<ResumenCompra />} />
            <Route path="/historial-compras" element={<HistorialCompras />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'VENTAS']} />}>
            <Route path="/nueva-venta" element={<NuevaVenta />} />
            <Route path="/resumen-venta" element={<ResumenVenta />} />
            <Route path="/historial-ventas" element={<HistorialVentas />} />
            <Route path="/registro-pago/:idVenta" element={<RegistroPago />} />
          </Route>
          {/* Agrega más rutas aquí */}
          {/* <Route path="/marcas" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Marcas />
            </ProtectedRoute>
          } 
           /> 
          */}
        </Route>
      </Routes>
    </>
  )
}



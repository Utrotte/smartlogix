import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.page').then(m => m.DashboardPage) },
  { path: 'inventario', loadComponent: () => import('./pages/inventario/inventario.page').then(m => m.InventarioPage) },
  { path: 'pedidos', loadComponent: () => import('./pages/pedidos/pedidos.page').then(m => m.PedidosPage) },
  { path: 'avisos', loadComponent: () => import('./pages/avisos/avisos.page').then(m => m.AvisosPage) },
  { path: 'clientes', loadComponent: () => import('./pages/clientes/clientes.page').then(m => m.ClientesPage) },
  { path: 'productos', loadComponent: () => import('./pages/productos/productos.page').then(m => m.ProductosPage) },
  { path: 'bodegas', loadComponent: () => import('./pages/bodegas/bodegas.page').then(m => m.BodegasPage) },
  { path: 'pagos', loadComponent: () => import('./pages/pagos/pagos.page').then(m => m.PagosPage) },
  { path: 'envios', loadComponent: () => import('./pages/envios/envios.page').then(m => m.EnviosPage) },
  { path: 'transportistas', loadComponent: () => import('./pages/transportistas/transportistas.page').then(m => m.TransportistasPage) },
  { path: 'rutas', loadComponent: () => import('./pages/rutas/rutas.page').then(m => m.RutasPage) },

  { path: 'home', loadComponent: () => import('./home/home.page').then(m => m.HomePage) },

  { path: '**', redirectTo: 'login' }
];
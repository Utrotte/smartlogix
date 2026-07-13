import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  gridOutline,
  cartOutline,
  cardOutline,
  busOutline,
  warningOutline,
  notificationsOutline,
  clipboardOutline,
  calendarOutline,
  chevronForwardOutline
} from 'ionicons/icons';
import {
  DashboardKpi,
  PedidoReciente,
  AlertaOperativa,
  EstadoEnvioResumen,
  DashboardService
} from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgFor, NgIf, IonIcon],
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  cargando = false;
  mensajeError = '';

  kpis: DashboardKpi[] = [];
  pedidosRecientes: PedidoReciente[] = [];
  alertas: AlertaOperativa[] = [];

  estadoEnvios: EstadoEnvioResumen = {
    programados: 0,
    enTransito: 0,
    entregados: 0,
    total: 0,
    porcentajeProgramados: 0,
    porcentajeEnTransito: 0,
    porcentajeEntregados: 0
  };

  constructor(private dashboardService: DashboardService) {
    addIcons({
      'grid-outline': gridOutline,
      'cart-outline': cartOutline,
      'card-outline': cardOutline,
      'bus-outline': busOutline,
      'warning-outline': warningOutline,
      'notifications-outline': notificationsOutline,
      'clipboard-outline': clipboardOutline,
      'calendar-outline': calendarOutline,
      'chevron-forward-outline': chevronForwardOutline,
    });
  }

  ngOnInit(): void {
    this.cargarDashboard();
  }

  cargarDashboard(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.dashboardService.obtenerResumen().subscribe({
      next: (resumen) => {
        this.kpis = resumen.kpis;
        this.pedidosRecientes = resumen.pedidosRecientes;
        this.alertas = resumen.alertas;
        this.estadoEnvios = resumen.estadoEnvios;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error cargando dashboard', error);
        this.cargando = false;

        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend. Revisa API Gateway y BFF.';
          return;
        }

        if (error.status === 401 || error.status === 403) {
          this.mensajeError = 'Tu sesión no tiene permisos o expiró. Inicia sesión nuevamente.';
          return;
        }

        this.mensajeError = 'No se pudo cargar el resumen del dashboard.';
      }
    });
  }
}
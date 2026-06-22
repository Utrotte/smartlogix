import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, map, of, catchError } from 'rxjs';

export interface DashboardKpi {
  title: string;
  value: string;
  trend: string;
  trendType: 'positive' | 'negative';
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'red';
}

export interface PedidoReciente {
  id: string;
  cliente: string;
  fecha: string;
  total: string;
  estado: string;
  badge: string;
}

export interface AlertaOperativa {
  titulo: string;
  descripcion: string;
  fecha: string;
  tipo: string;
  badge: string;
  icon: string;
}

export interface EstadoEnvioResumen {
  programados: number;
  enTransito: number;
  entregados: number;
  total: number;
  porcentajeProgramados: number;
  porcentajeEnTransito: number;
  porcentajeEntregados: number;
}

export interface DashboardResumen {
  kpis: DashboardKpi[];
  pedidosRecientes: PedidoReciente[];
  alertas: AlertaOperativa[];
  estadoEnvios: EstadoEnvioResumen;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly dashboardUrl = '/api/bff/dashboard/resumen';
  private readonly pedidosUrl = '/api/pedidos';

  constructor(private http: HttpClient) {}

  obtenerResumen(): Observable<DashboardResumen> {
    const headers = this.obtenerHeaders();

    return forkJoin({
      dashboard: this.http.get<any>(this.dashboardUrl, { headers }).pipe(
        catchError(() => of({}))
      ),
      pedidos: this.http.get<any[]>(this.pedidosUrl, { headers }).pipe(
        catchError(() => of([]))
      )
    }).pipe(
      map(({ dashboard, pedidos }) => this.normalizarRespuesta(dashboard, pedidos))
    );
  }

  private obtenerHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      return new HttpHeaders();
    }

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  private normalizarRespuesta(data: any, pedidosFallback: any[]): DashboardResumen {
    const pedidosDesdeBff =
      data?.ultimosPedidos ??
      data?.pedidosRecientes ??
      data?.pedidos ??
      [];

    const pedidosBase = Array.isArray(pedidosDesdeBff) && pedidosDesdeBff.length > 0
      ? pedidosDesdeBff
      : pedidosFallback;

    const pedidosRecientes = this.normalizarPedidos(pedidosBase);

    const programados = Number(
      data?.estadoEnvios?.programados ??
      data?.enviosProgramados ??
      0
    );

    const enTransito = Number(
      data?.estadoEnvios?.enTransito ??
      data?.enviosEnTransito ??
      data?.enviosTransito ??
      0
    );

    const entregados = Number(
      data?.estadoEnvios?.entregados ??
      data?.enviosEntregados ??
      0
    );

    const totalBackend = Number(
      data?.estadoEnvios?.total ??
      data?.totalEnvios ??
      0
    );

    const totalCalculado = programados + enTransito + entregados;
    const total = totalBackend > 0 ? totalBackend : totalCalculado;

    return {
      kpis: [
        {
          title: 'Pedidos de hoy',
          value: String(data?.pedidosHoy ?? data?.totalPedidosHoy ?? pedidosRecientes.length ?? 0),
          trend: this.obtenerTendencia(data?.variacionPedidosHoy),
          trendType: this.obtenerTipoTendencia(data?.variacionPedidosHoy),
          icon: 'cart-outline',
          color: 'blue',
        },
        {
          title: 'Pagos pendientes',
          value: String(data?.pagosPendientes ?? data?.totalPagosPendientes ?? 0),
          trend: this.obtenerTendencia(data?.variacionPagosPendientes),
          trendType: this.obtenerTipoTendencia(data?.variacionPagosPendientes),
          icon: 'card-outline',
          color: 'green',
        },
        {
          title: 'Envíos en tránsito',
          value: String(enTransito),
          trend: this.obtenerTendencia(data?.variacionEnviosTransito),
          trendType: this.obtenerTipoTendencia(data?.variacionEnviosTransito),
          icon: 'bus-outline',
          color: 'blue',
        },
        {
          title: 'Stock crítico',
          value: String(data?.stockCritico ?? data?.productosStockCritico ?? 0),
          trend: this.obtenerTendencia(data?.variacionStockCritico),
          trendType: this.obtenerTipoTendencia(data?.variacionStockCritico),
          icon: 'warning-outline',
          color: 'yellow',
        },
      ],

      pedidosRecientes,

      alertas: this.normalizarAlertas(data?.alertas ?? data?.alertasOperativas ?? []),

      estadoEnvios: {
        programados,
        enTransito,
        entregados,
        total,
        porcentajeProgramados: this.calcularPorcentaje(programados, total),
        porcentajeEnTransito: this.calcularPorcentaje(enTransito, total),
        porcentajeEntregados: this.calcularPorcentaje(entregados, total),
      }
    };
  }

  private normalizarPedidos(pedidos: any[]): PedidoReciente[] {
    return pedidos.slice(0, 5).map((pedido) => {
      const estado =
        pedido.estado ??
        pedido.estadoPedido ??
        pedido.estado?.nombre ??
        pedido.estadoPedido?.nombre ??
        'Pendiente';

      const codigoPedido =
        pedido.codigoPedido ??
        pedido.codigo ??
        pedido.id ??
        `#PED-${pedido.idPedido ?? pedido.idPedidoCliente ?? ''}`;

      const cliente =
        pedido.cliente ??
        pedido.nombreCliente ??
        pedido.cliente?.nombre ??
        pedido.razonSocialCliente ??
        pedido.idCliente ??
        'Cliente no informado';

      return {
        id: String(codigoPedido).startsWith('#') ? String(codigoPedido) : `#PED-${codigoPedido}`,
        cliente: String(cliente),
        fecha: this.formatearFecha(
          pedido.fecha ??
          pedido.fechaPedido ??
          pedido.fechaRegistro ??
          pedido.fechaCreacion
        ),
        total: this.formatearMonto(pedido.total ?? pedido.montoTotal ?? pedido.monto ?? 0),
        estado: String(estado),
        badge: this.obtenerBadgeEstado(String(estado)),
      };
    });
  }

  private normalizarAlertas(alertas: any[]): AlertaOperativa[] {
    return alertas.slice(0, 3).map((alerta) => {
      const tipo = alerta.tipo ?? alerta.nivel ?? 'Información';

      return {
        titulo: alerta.titulo ?? alerta.nombre ?? 'Alerta operativa',
        descripcion: alerta.descripcion ?? alerta.mensaje ?? '',
        fecha: this.formatearFecha(alerta.fecha ?? alerta.fechaCreacion),
        tipo,
        badge: this.obtenerBadgeAlerta(tipo),
        icon: alerta.icon ?? this.obtenerIconoAlerta(tipo),
      };
    });
  }

  private calcularPorcentaje(valor: number, total: number): number {
    if (!total || total <= 0) {
      return 0;
    }

    return Math.round((valor / total) * 100);
  }

  private obtenerTendencia(valor: any): string {
    if (valor === null || valor === undefined || valor === '') {
      return '0%';
    }

    const numero = Number(valor);

    if (Number.isNaN(numero)) {
      return '0%';
    }

    if (numero > 0) {
      return `↑ ${numero}%`;
    }

    if (numero < 0) {
      return `↓ ${Math.abs(numero)}%`;
    }

    return '0%';
  }

  private obtenerTipoTendencia(valor: any): 'positive' | 'negative' {
    const numero = Number(valor);

    if (Number.isNaN(numero)) {
      return 'positive';
    }

    return numero < 0 ? 'negative' : 'positive';
  }

  private obtenerBadgeEstado(estado: string): string {
    const valor = estado.toLowerCase();

    if (valor.includes('entregado') || valor.includes('enviado') || valor.includes('aprobado')) {
      return 'green';
    }

    if (valor.includes('preparación') || valor.includes('preparacion') || valor.includes('programado')) {
      return 'yellow';
    }

    if (valor.includes('rechazado') || valor.includes('cancelado')) {
      return 'red';
    }

    return 'gray';
  }

  private obtenerBadgeAlerta(tipo: string): string {
    const valor = tipo.toLowerCase();

    if (valor.includes('crítico') || valor.includes('critico') || valor.includes('error')) {
      return 'red';
    }

    if (valor.includes('advertencia') || valor.includes('warning')) {
      return 'yellow';
    }

    return 'purple';
  }

  private obtenerIconoAlerta(tipo: string): string {
    const valor = tipo.toLowerCase();

    if (valor.includes('pago')) {
      return 'card-outline';
    }

    if (valor.includes('stock') || valor.includes('inventario')) {
      return 'cube-outline';
    }

    if (valor.includes('transportista') || valor.includes('envío') || valor.includes('envio')) {
      return 'bus-outline';
    }

    return 'notifications-outline';
  }

  private formatearMonto(valor: number): string {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0
    }).format(Number(valor ?? 0));
  }

  private formatearFecha(valor: any): string {
    if (!valor) {
      return 'Sin fecha';
    }

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {
      return String(valor);
    }

    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(fecha);
  }
}
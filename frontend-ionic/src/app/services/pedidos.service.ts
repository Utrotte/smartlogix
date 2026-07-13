import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';

export interface PedidoVista {
  idPedido: number;
  codigoPedido: string;
  cliente: string;
  fecha: string;
  estado: string;
  estadoClase: string;
  estadoPago: string;
  estadoPagoClase: string;
  total: string;
}

@Injectable({
  providedIn: 'root'
})
export class PedidosService {
  private readonly pedidosUrl = '/api/pedidos';
  private readonly pagosUrl = '/api/pagos';
  private readonly enviosUrl = '/api/envios';

  constructor(private http: HttpClient) {}

  listarPedidosVista(): Observable<PedidoVista[]> {
    const headers = this.obtenerHeaders();

    return forkJoin({
      pedidos: this.http.get<any>(this.pedidosUrl, { headers }).pipe(catchError(() => of([]))),
      pagos: this.http.get<any>(this.pagosUrl, { headers }).pipe(catchError(() => of([]))),
      envios: this.http.get<any>(this.enviosUrl, { headers }).pipe(catchError(() => of([]))),
    }).pipe(
      map(({ pedidos, pagos, envios }) => {
        const pedidosArray = this.extraerArray(pedidos);
        const pagosArray = this.extraerArray(pagos);
        const enviosArray = this.extraerArray(envios);

        return pedidosArray.map((pedido) => this.normalizarPedido(pedido, pagosArray, enviosArray));
      })
    );
  }
    crearPedido(datos: {
      idCliente: number;
      idProducto: number;
      idBodega: number;
      cantidad: number;
      precioUnitario: number;
    }): Observable<any> {
      return this.http.post<any>(this.pedidosUrl, datos, {
        headers: this.obtenerHeaders()
      });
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

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) {
      return respuesta;
    }

    if (Array.isArray(respuesta?.content)) {
      return respuesta.content;
    }

    if (Array.isArray(respuesta?.data)) {
      return respuesta.data;
    }

    if (Array.isArray(respuesta?.items)) {
      return respuesta.items;
    }

    return [];
  }

  private normalizarPedido(pedido: any, pagos: any[], envios: any[]): PedidoVista {
    const idPedido = Number(
      pedido.idPedido ??
      pedido.id ??
      pedido.id_pedido ??
      0
    );

    const pagoAsociado = pagos.find((pago) => {
      const idPedidoPago = Number(
        pago.idPedido ??
        pago.pedido?.idPedido ??
        pago.id_pedido ??
        0
      );

      return idPedidoPago === idPedido;
    });

    const envioAsociado = envios.find((envio) => {
      const idPedidoEnvio = Number(
        envio.idPedido ??
        envio.pedido?.idPedido ??
        envio.id_pedido ??
        0
      );

      return idPedidoEnvio === idPedido;
    });

    const estadoPedido = this.obtenerEstadoPedido(pedido, envioAsociado);
    const estadoPago = this.obtenerEstadoPago(pagoAsociado);

    const codigoPedido =
      pedido.codigoPedido ??
      pedido.codigo ??
      pedido.numeroPedido ??
      `PED-${String(idPedido).padStart(5, '0')}`;

    const cliente =
      pedido.cliente?.nombre ??
      pedido.cliente?.razonSocial ??
      pedido.nombreCliente ??
      pedido.razonSocialCliente ??
      (pedido.idCliente ? `Cliente #${pedido.idCliente}` : undefined) ??
      'Cliente no informado';

    const fecha =
      pedido.fechaPedido ??
      pedido.fechaRegistro ??
      pedido.fechaCreacion ??
      pedido.fecha ??
      null;

    const total =
      pedido.total ??
      pedido.montoTotal ??
      pedido.totalPedido ??
      pedido.monto ??
      0;

    return {
      idPedido,
      codigoPedido: String(codigoPedido).startsWith('#') ? String(codigoPedido) : `#${codigoPedido}`,
      cliente: String(cliente),
      fecha: this.formatearFecha(fecha),
      estado: estadoPedido,
      estadoClase: this.obtenerClaseEstadoPedido(estadoPedido),
      estadoPago,
      estadoPagoClase: this.obtenerClaseEstadoPago(estadoPago),
      total: this.formatearMonto(total),
    };
  }

  private obtenerEstadoPedido(pedido: any, envioAsociado: any): string {
    const estado =
      pedido.estadoPedido?.nombre ??
      pedido.estado?.nombre ??
      pedido.estadoPedido ??
      pedido.estado ??
      '';

    if (estado) {
      return String(estado);
    }

    if (envioAsociado) {
      const estadoEnvio =
        envioAsociado.estadoEnvio?.nombre ??
        envioAsociado.estado?.nombre ??
        envioAsociado.estadoEnvio ??
        '';

      if (String(estadoEnvio).toLowerCase().includes('entregado')) {
        return 'Enviado';
      }

      return 'En preparación';
    }

    return 'Pendiente';
  }

  private obtenerEstadoPago(pago: any): string {
    if (!pago) {
      return 'Pendiente';
    }

    return String(
      pago.estadoPago?.nombre ??
      pago.estado?.nombre ??
      pago.estadoPago ??
      pago.estado ??
      'Pendiente'
    );
  }

  private obtenerClaseEstadoPedido(estado: string): string {
    const valor = estado.toLowerCase();

    if (valor.includes('enviado') || valor.includes('entregado')) {
      return 'badge-green';
    }

    if (valor.includes('preparación') || valor.includes('preparacion') || valor.includes('programado')) {
      return 'badge-yellow';
    }

    if (valor.includes('rechazado') || valor.includes('cancelado')) {
      return 'badge-red';
    }

    return 'badge-gray';
  }

  private obtenerClaseEstadoPago(estado: string): string {
    const valor = estado.toLowerCase();

    if (valor.includes('aprobado') || valor.includes('pagado') || valor.includes('validado')) {
      return 'badge-green';
    }

    if (valor.includes('rechazado') || valor.includes('anulado')) {
      return 'badge-red';
    }

    return 'badge-yellow';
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
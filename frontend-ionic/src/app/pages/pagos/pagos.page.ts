import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  searchOutline,
  ellipsisHorizontalOutline,
  cardOutline,
  checkmarkCircleOutline
} from 'ionicons/icons';
import { PagosService } from '../../services/pagos.service';

export interface PagoVista {
  idPago: number;
  idPedido: number | string;
  cliente: string;
  metodo: string;
  monto: number;
  estado: string;
  estadoClase: string;
  referencia: string;
  fecha: string;
}

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [CommonModule, FormsModule, IonIcon],
  templateUrl: './pagos.page.html',
  styleUrls: ['./pagos.page.scss']
})
export class PagosPage implements OnInit {
  cargando = false;
  mensajeError = '';
  
  pagos: PagoVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  constructor(private pagosService: PagosService) {
    addIcons({
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
      'card-outline': cardOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
      'add-outline': addOutline,
    });
  }

  ngOnInit(): void {
    this.cargarPagos();
  }

  cargarPagos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.pagosService.listarPagos().subscribe({
      next: (respuesta) => {
        this.pagos = this.normalizarPagos(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando pagos', error);
        this.cargando = false;
        this.mensajeError = 'No se pudieron cargar los pagos.';
      }
    });
  }

  private normalizarPagos(respuesta: any): PagoVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(p => ({
      idPago: p.idPago ?? p.id ?? 0,
      idPedido: p.idPedido ?? p.pedido?.idPedido ?? p.id_pedido ?? 0,
      cliente: p.cliente ?? p.nombreCliente ?? 'No informado',
      metodo: p.metodo ?? p.metodoPago ?? 'No especificado',
      monto: Number(p.monto ?? p.montoTotal ?? p.total ?? 0),
      estado: p.estado ?? p.estadoPago ?? 'PENDIENTE',
      estadoClase: this.obtenerClaseEstado(p.estado ?? p.estadoPago ?? 'PENDIENTE'),
      referencia: p.referencia ?? p.numeroReferencia ?? '-',
      fecha: p.fecha ?? p.fechaCreacion ?? 'N/A'
    }));
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  private obtenerClaseEstado(estado: string): string {
    const est = estado.toLowerCase();
    if (est.includes('aprobado') || est.includes('pagado')) return 'badge-green';
    if (est.includes('pendiente') || est.includes('en espera')) return 'badge-yellow';
    if (est.includes('rechazado')) return 'badge-red';
    return 'badge-gray';
  }

  get pagosFiltrados(): PagoVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.pagos.filter(p =>
      String(p.idPago).includes(texto) ||
      String(p.idPedido).includes(texto) ||
      p.cliente.toLowerCase().includes(texto) ||
      p.referencia.toLowerCase().includes(texto)
    );
  }

  get pagosPaginados(): PagoVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.pagosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.pagosFiltrados.length / this.itemsPorPagina);
  }

  get pagosAprobados(): number {
    return this.pagos.filter(p => p.estado.toLowerCase().includes('aprobado') || p.estado.toLowerCase().includes('pagado')).length;
  }

  get pagosPendientes(): number {
    return this.pagos.filter(p => p.estado.toLowerCase().includes('pendiente')).length;
  }

  get montoPendiente(): number {
    return this.pagos
      .filter(p => p.estado.toLowerCase().includes('pendiente'))
      .reduce((sum, p) => sum + p.monto, 0);
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  get rangoInicioPagos(): number {
    if (this.pagosFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFinPagos(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.pagosFiltrados.length);
  }

  get paginasPagos(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }
}

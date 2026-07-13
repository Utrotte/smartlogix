import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  calendarOutline,
  cartOutline,
  checkmarkCircleOutline,
  clipboardOutline,
  ellipsisHorizontalOutline,
  searchOutline,
  busOutline
} from 'ionicons/icons';
import { PedidoVista, PedidosService } from '../../services/pedidos.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
})
export class PedidosPage implements OnInit {
  cargando = false;
  mensajeError = '';

  pedidos: PedidoVista[] = [];

  busqueda = '';
  estadoSeleccionado = 'Todos los estados';

  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNuevoPedido = false;
  creandoPedido = false;
  errorModal = '';

  nuevoPedido = {
    idCliente: 1,
    idProducto: 1,
    idBodega: 1,
    cantidad: 1,
    precioUnitario: 1000
  };

  constructor(private pedidosService: PedidosService) {
    addIcons({
      'add-outline': addOutline,
      'calendar-outline': calendarOutline,
      'cart-outline': cartOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
      'clipboard-outline': clipboardOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
      'search-outline': searchOutline,
      'bus-outline': busOutline,
    });
  }

  ngOnInit(): void {
    this.cargarPedidos();
  }

  cargarPedidos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.pedidosService.listarPedidosVista().subscribe({
      next: (pedidos) => {
        this.pedidos = pedidos;
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando pedidos', error);
        this.cargando = false;

        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend. Revisa API Gateway.';
          return;
        }

        if (error.status === 401 || error.status === 403) {
          this.mensajeError = 'Tu sesión no tiene permisos o expiró.';
          return;
        }

        this.mensajeError = 'No se pudieron cargar los pedidos.';
      }
    });
  }

  get pedidosFiltrados(): PedidoVista[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.pedidos.filter((pedido) => {
      const coincideTexto =
        !texto ||
        pedido.codigoPedido.toLowerCase().includes(texto) ||
        pedido.cliente.toLowerCase().includes(texto) ||
        pedido.estado.toLowerCase().includes(texto) ||
        pedido.estadoPago.toLowerCase().includes(texto);

      const coincideEstado =
        this.estadoSeleccionado === 'Todos los estados' ||
        pedido.estado === this.estadoSeleccionado;

      return coincideTexto && coincideEstado;
    });
  }

  get pedidosPaginados(): PedidoVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    const fin = inicio + this.itemsPorPagina;
    return this.pedidosFiltrados.slice(inicio, fin);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.pedidosFiltrados.length / this.itemsPorPagina));
  }

  get paginas(): number[] {
    const total = this.totalPaginas;
    const paginas: number[] = [];
    for (let i = 1; i <= total && i <= 5; i++) {
      paginas.push(i);
    }
    return paginas;
  }

  get totalPedidos(): number {
    return this.pedidosFiltrados.length;
  }

  get pedidosPendientes(): number {
    return this.pedidos.filter(p =>
      p.estado.toLowerCase().includes('pendiente')
    ).length;
  }

  get pedidosAprobados(): number {
    return this.pedidos.filter(p =>
      p.estadoPago.toLowerCase().includes('aprobado') ||
      p.estadoPago.toLowerCase().includes('pagado')
    ).length;
  }

  get pedidosEnviados(): number {
    return this.pedidos.filter(p =>
      p.estado.toLowerCase().includes('enviado') ||
      p.estado.toLowerCase().includes('entregado')
    ).length;
  }

  get rangoInicio(): number {
    if (this.pedidosFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.pedidosFiltrados.length);
  }

  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaActual = pagina;
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.estadoSeleccionado = 'Todos los estados';
    this.paginaActual = 1;
  }

  abrirModalNuevoPedido(): void {
    this.errorModal = '';
    this.mostrarModalNuevoPedido = true;
    this.nuevoPedido = {
      idCliente: 1,
      idProducto: 1,
      idBodega: 1,
      cantidad: 1,
      precioUnitario: 1000
    };
  }

  cerrarModalNuevoPedido(): void {
    if (this.creandoPedido) return;
    this.mostrarModalNuevoPedido = false;
    this.errorModal = '';
  }

  crearNuevoPedido(): void {
    this.errorModal = '';

    if (
      !this.nuevoPedido.idCliente ||
      !this.nuevoPedido.idProducto ||
      !this.nuevoPedido.idBodega ||
      !this.nuevoPedido.cantidad ||
      !this.nuevoPedido.precioUnitario
    ) {
      this.errorModal = 'Debes completar todos los campos.';
      return;
    }

    if (this.nuevoPedido.cantidad <= 0) {
      this.errorModal = 'La cantidad debe ser mayor a cero.';
      return;
    }

    if (this.nuevoPedido.precioUnitario <= 0) {
      this.errorModal = 'El precio unitario debe ser mayor a cero.';
      return;
    }

    this.creandoPedido = true;

    this.pedidosService.crearPedido({
      idCliente: Number(this.nuevoPedido.idCliente),
      idProducto: Number(this.nuevoPedido.idProducto),
      idBodega: Number(this.nuevoPedido.idBodega),
      cantidad: Number(this.nuevoPedido.cantidad),
      precioUnitario: Number(this.nuevoPedido.precioUnitario)
    }).subscribe({
      next: () => {
        this.creandoPedido = false;
        this.mostrarModalNuevoPedido = false;
        this.cargarPedidos();
      },
      error: (error) => {
        console.error('Error creando pedido', error);
        this.creandoPedido = false;

        if (error.status === 0) {
          this.errorModal = 'No hay conexión con el backend.';
          return;
        }

        if (error.status === 400) {
          this.errorModal = 'El backend rechazó los datos enviados. Revisa los campos.';
          return;
        }

        if (error.status === 401 || error.status === 403) {
          this.errorModal = 'Tu sesión no tiene permisos para crear pedidos.';
          return;
        }

        this.errorModal = 'No se pudo crear el pedido.';
      }
    });
  }
}
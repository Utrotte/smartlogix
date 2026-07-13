import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  busOutline,
  searchOutline,
  ellipsisHorizontalOutline,
  locationOutline,
  refreshOutline,
  checkmarkCircleOutline
} from 'ionicons/icons';
import { EnviosService } from '../../services/envios.service';

export interface EnvioVista {
  idEnvio: number;
  idPedido: number | string;
  codigoEnvio: string;
  transportista: string;
  estado: string;
  estadoClase: string;
  fechaEstimada: string;
  observacion: string;
}

@Component({
  selector: 'app-envios',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './envios.page.html',
  styleUrls: ['./envios.page.scss'],
})
export class EnviosPage implements OnInit {
  cargando = false;
  mensajeError = '';

  envios: EnvioVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNuevoEnvio = false;
  creandoEnvio = false;
  errorModal = '';

  nuevoEnvio = {
    idPedido: 0,
    idTransportista: 0,
    codigoEnvio: '',
    fechaProgramacion: '',
    fechaEstimadaEntrega: '',
    observacion: ''
  };

  constructor(private enviosService: EnviosService) {
    addIcons({
      'add-outline': addOutline,
      'bus-outline': busOutline,
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
      'location-outline': locationOutline,
      'refresh-outline': refreshOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
    });
  }

  ngOnInit(): void {
    this.cargarEnvios();
  }

  cargarEnvios(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.enviosService.listarEnvios().subscribe({
      next: (respuesta) => {
        this.envios = this.normalizarEnvios(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando envíos', error);
        this.cargando = false;

        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend. Revisa API Gateway.';
          return;
        }
        this.mensajeError = 'No se pudieron cargar los envíos.';
      }
    });
  }

  private normalizarEnvios(respuesta: any): EnvioVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(e => ({
      idEnvio: e.idEnvio ?? e.id ?? 0,
      idPedido: e.idPedido ?? e.pedido?.idPedido ?? 0,
      codigoEnvio: e.codigoEnvio ?? e.codigo ?? `ENV-${e.idEnvio ?? e.id ?? 0}`,
      transportista:
        e.transportista?.nombre ??
        e.nombreTransportista ??
        (e.idTransportista ? `Transportista #${e.idTransportista}` : 'No asignado'),
      estado:
        e.estadoEnvio?.nombre ??
        e.estado?.nombre ??
        e.estadoEnvio ??
        e.estado ??
        'Pendiente',
      estadoClase: this.obtenerClaseEstado(
        e.estadoEnvio?.nombre ?? e.estado?.nombre ?? e.estadoEnvio ?? e.estado ?? ''
      ),
      fechaEstimada: e.fechaEstimadaEntrega ?? e.fechaEstimada ?? e.fechaProgramacion ?? 'Sin fecha',
      observacion: e.observacion ?? ''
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
    const val = estado.toLowerCase();
    if (val.includes('entregado')) return 'badge-green';
    if (val.includes('tránsito') || val.includes('transito')) return 'badge-blue';
    if (val.includes('programado') || val.includes('preparac')) return 'badge-yellow';
    if (val.includes('cancelado')) return 'badge-red';
    return 'badge-gray';
  }

  get enviosFiltrados(): EnvioVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.envios.filter(e =>
      e.codigoEnvio.toLowerCase().includes(texto) ||
      String(e.idPedido).includes(texto) ||
      e.transportista.toLowerCase().includes(texto) ||
      e.estado.toLowerCase().includes(texto)
    );
  }

  get enviosPaginados(): EnvioVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.enviosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.enviosFiltrados.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get rangoInicio(): number {
    if (this.enviosFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.enviosFiltrados.length);
  }

  get enTransito(): number {
    return this.envios.filter(e => e.estado.toLowerCase().includes('tránsito') || e.estado.toLowerCase().includes('transito')).length;
  }

  get programados(): number {
    return this.envios.filter(e => e.estado.toLowerCase().includes('programado')).length;
  }

  get entregados(): number {
    return this.envios.filter(e => e.estado.toLowerCase().includes('entregado')).length;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) this.paginaActual = pagina;
  }

  abrirModalNuevoEnvio(): void {
    this.errorModal = '';
    this.mostrarModalNuevoEnvio = true;
    this.nuevoEnvio = {
      idPedido: 0,
      idTransportista: 0,
      codigoEnvio: '',
      fechaProgramacion: '',
      fechaEstimadaEntrega: '',
      observacion: ''
    };
  }

  cerrarModalNuevoEnvio(): void {
    if (this.creandoEnvio) return;
    this.mostrarModalNuevoEnvio = false;
    this.errorModal = '';
  }

  crearNuevoEnvio(): void {
    this.errorModal = '';

    if (!this.nuevoEnvio.idPedido || !this.nuevoEnvio.idTransportista) {
      this.errorModal = 'ID Pedido e ID Transportista son requeridos.';
      return;
    }

    this.creandoEnvio = true;

    this.enviosService.crearEnvio({
      idPedido: Number(this.nuevoEnvio.idPedido),
      idTransportista: Number(this.nuevoEnvio.idTransportista),
      codigoEnvio: this.nuevoEnvio.codigoEnvio || `ENV-${Date.now()}`,
      estadoEnvio: { idEstadoEnvio: 1 },
      fechaProgramacion: this.nuevoEnvio.fechaProgramacion || null,
      fechaEstimadaEntrega: this.nuevoEnvio.fechaEstimadaEntrega || null,
      observacion: this.nuevoEnvio.observacion
    }).subscribe({
      next: () => {
        this.creandoEnvio = false;
        this.mostrarModalNuevoEnvio = false;
        this.cargarEnvios();
      },
      error: (error) => {
        console.error('Error creando envío', error);
        this.creandoEnvio = false;
        if (error.status === 0) {
          this.errorModal = 'No hay conexión con el backend.';
          return;
        }
        if (error.status === 400) {
          this.errorModal = 'Datos inválidos. Revisa los campos.';
          return;
        }
        this.errorModal = 'No se pudo crear el envío.';
      }
    });
  }
}

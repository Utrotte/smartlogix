import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  carOutline,
  searchOutline,
  ellipsisHorizontalOutline,
  checkmarkCircleOutline
} from 'ionicons/icons';
import { TransportistasService } from '../../services/transportistas.service';

export interface TransportistaVista {
  idTransportista: number;
  nombre: string;
  servicio: string;
  zona: string;
  disponibilidad: string;
  estado: string;
  estadoClase: string;
}

@Component({
  selector: 'app-transportistas',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './transportistas.page.html',
  styleUrls: ['./transportistas.page.scss'],
})
export class TransportistasPage implements OnInit {
  cargando = false;
  mensajeError = '';

  transportistas: TransportistaVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNuevo = false;
  creando = false;
  errorModal = '';

  nuevoTransportista = {
    nombre: '',
    rut: '',
    servicio: '',
    zona: '',
    telefono: '',
    correo: ''
  };

  constructor(private transportistasService: TransportistasService) {
    addIcons({
      'add-outline': addOutline,
      'car-outline': carOutline,
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
    });
  }

  ngOnInit(): void {
    this.cargarTransportistas();
  }

  cargarTransportistas(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.transportistasService.listarTransportistas().subscribe({
      next: (respuesta) => {
        this.transportistas = this.normalizar(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando transportistas', error);
        this.cargando = false;
        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend.';
          return;
        }
        this.mensajeError = 'No se pudieron cargar los transportistas.';
      }
    });
  }

  private normalizar(respuesta: any): TransportistaVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(t => ({
      idTransportista: t.idTransportista ?? t.id ?? 0,
      nombre: t.nombre ?? t.razonSocial ?? 'Sin nombre',
      servicio: t.servicio ?? t.tipoServicio ?? t.tipo ?? 'No especificado',
      zona: t.zona ?? t.zonaCobertura ?? t.region ?? 'No especificada',
      disponibilidad: t.disponibilidad ?? (t.activo ? 'Disponible' : 'No disponible'),
      estado: t.estado ?? (t.activo ? 'ACTIVO' : 'INACTIVO'),
      estadoClase: (t.activo || t.estado === 'ACTIVO') ? 'badge-green' : 'badge-gray'
    }));
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  get transportistasFiltrados(): TransportistaVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.transportistas.filter(t =>
      t.nombre.toLowerCase().includes(texto) ||
      t.zona.toLowerCase().includes(texto) ||
      t.servicio.toLowerCase().includes(texto)
    );
  }

  get transportistasPaginados(): TransportistaVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.transportistasFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.transportistasFiltrados.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get rangoInicio(): number {
    if (this.transportistasFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.transportistasFiltrados.length);
  }

  get activos(): number {
    return this.transportistas.filter(t => t.estado === 'ACTIVO').length;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) this.paginaActual = pagina;
  }

  abrirModal(): void {
    this.errorModal = '';
    this.mostrarModalNuevo = true;
    this.nuevoTransportista = { nombre: '', rut: '', servicio: '', zona: '', telefono: '', correo: '' };
  }

  cerrarModal(): void {
    if (this.creando) return;
    this.mostrarModalNuevo = false;
    this.errorModal = '';
  }

  crearTransportista(): void {
    this.errorModal = '';
    if (!this.nuevoTransportista.nombre?.trim()) {
      this.errorModal = 'El nombre es requerido.';
      return;
    }

    this.creando = true;
    this.transportistasService.crearTransportista(this.nuevoTransportista).subscribe({
      next: () => {
        this.creando = false;
        this.mostrarModalNuevo = false;
        this.cargarTransportistas();
      },
      error: (error) => {
        this.creando = false;
        this.errorModal = error.status === 400 ? 'Datos inválidos.' : 'No se pudo crear el transportista.';
      }
    });
  }
}

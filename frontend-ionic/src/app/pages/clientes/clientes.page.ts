import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  searchOutline,
  ellipsisHorizontalOutline,
  personOutline
} from 'ionicons/icons';
import { ClientesService } from '../../services/clientes.service';

export interface ClienteVista {
  idCliente: number;
  nombre: string;
  correo: string;
  telefono: string;
  tipo: string;
  estado: string;
  estadoClase: string;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, IonIcon],
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss']
})
export class ClientesPage implements OnInit {
  cargando = false;
  mensajeError = '';
  
  clientes: ClienteVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNuevoCliente = false;
  creadoCliente = false;
  errorModal = '';

  nuevoCliente = {
    nombre: '',
    correo: '',
    telefono: '',
    tipo: 'Persona',
    documento: ''
  };

  constructor(private clientesService: ClientesService) {
    addIcons({
      'add-outline': addOutline,
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
      'person-outline': personOutline,
    });
  }

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.clientesService.listarClientes().subscribe({
      next: (respuesta) => {
        this.clientes = this.normalizarClientes(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando clientes', error);
        this.cargando = false;

        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend.';
          return;
        }

        this.mensajeError = 'No se pudieron cargar los clientes.';
      }
    });
  }

  private normalizarClientes(respuesta: any): ClienteVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(cliente => ({
      idCliente: cliente.idCliente ?? cliente.id ?? 0,
      nombre: cliente.nombre ?? cliente.razonSocial ?? 'Sin nombre',
      correo: cliente.correo ?? cliente.email ?? 'No informado',
      telefono: cliente.telefono ?? cliente.phone ?? 'No informado',
      tipo: cliente.nombreTipoCliente ?? cliente.tipo ?? 'No informado',
      estado: cliente.estado ?? 'ACTIVO',
      estadoClase: `badge-${cliente.estado === 'ACTIVO' ? 'green' : 'gray'}`
    }));
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  get clientesFiltrados(): ClienteVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.clientes.filter(c =>
      c.nombre.toLowerCase().includes(texto) ||
      c.correo.toLowerCase().includes(texto) ||
      c.telefono.includes(texto)
    );
  }

  get clientesPaginados(): ClienteVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.clientesFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.clientesFiltrados.length / this.itemsPorPagina));
  }

  get totalPaginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get clientesActivos(): number {
    return this.clientes.filter(c => c.estado === 'ACTIVO').length;
  }

  get clientesInactivos(): number {
    return this.clientes.filter(c => c.estado !== 'ACTIVO').length;
  }

  get rangoInicioClientes(): number {
    if (this.clientesFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFinClientes(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.clientesFiltrados.length);
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  abrirModalNuevoCliente(): void {
    this.errorModal = '';
    this.mostrarModalNuevoCliente = true;
    this.nuevoCliente = { nombre: '', correo: '', telefono: '', tipo: 'Persona', documento: '' };
  }

  cerrarModalNuevoCliente(): void {
    if (this.creadoCliente) return;
    this.mostrarModalNuevoCliente = false;
    this.errorModal = '';
  }

  crearNuevoCliente(): void {
    this.errorModal = '';
    if (!this.nuevoCliente.nombre?.trim() || !this.nuevoCliente.correo?.trim()) {
      this.errorModal = 'Nombre y correo son requeridos.';
      return;
    }

    this.creadoCliente = true;
    this.clientesService.crearCliente({
      nombre: this.nuevoCliente.nombre,
      correo: this.nuevoCliente.correo,
      telefono: this.nuevoCliente.telefono,
      tipo: this.nuevoCliente.tipo,
      documento: this.nuevoCliente.documento
    }).subscribe({
      next: () => {
        this.creadoCliente = false;
        this.mostrarModalNuevoCliente = false;
        this.cargarClientes();
      },
      error: (error) => {
        this.creadoCliente = false;
        this.errorModal = error.status === 400 ? 'Datos inválidos.' : 'No se pudo crear el cliente.';
      }
    });
  }
}

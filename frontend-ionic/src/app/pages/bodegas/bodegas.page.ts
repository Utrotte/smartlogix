import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  businessOutline,
  searchOutline,
  ellipsisHorizontalOutline
} from 'ionicons/icons';
import { BodegasService } from '../../services/bodegas.service';

export interface BodegaVista {
  idBodega: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  region: string;
  capacidad: number;
  estado: string;
  estadoClase: string;
}

@Component({
  selector: 'app-bodegas',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './bodegas.page.html',
  styleUrls: ['./bodegas.page.scss'],
})
export class BodegasPage implements OnInit {
  cargando = false;
  mensajeError = '';

  bodegas: BodegaVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNueva = false;
  creando = false;
  errorModal = '';

  nuevaBodega = {
    nombre: '',
    direccion: '',
    ciudad: '',
    region: '',
    capacidadMaxima: 0
  };

  constructor(private bodegasService: BodegasService) {
    addIcons({
      'add-outline': addOutline,
      'business-outline': businessOutline,
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
    });
  }

  ngOnInit(): void {
    this.cargarBodegas();
  }

  cargarBodegas(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.bodegasService.listarBodegas().subscribe({
      next: (respuesta) => {
        this.bodegas = this.normalizar(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando bodegas', error);
        this.cargando = false;
        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend.';
          return;
        }
        this.mensajeError = 'No se pudieron cargar las bodegas.';
      }
    });
  }

  private normalizar(respuesta: any): BodegaVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(b => ({
      idBodega: b.idBodega ?? b.id ?? 0,
      nombre: b.nombre ?? b.nombreBodega ?? 'Sin nombre',
      direccion: b.direccion ?? b.calle ?? 'No informada',
      ciudad: b.ciudad ?? 'No informada',
      region: b.region ?? b.regionNombre ?? 'No informada',
      capacidad: Number(b.capacidadMaxima ?? b.capacidad ?? 0),
      estado: b.activo ? 'ACTIVO' : (b.estado ?? 'INACTIVO'),
      estadoClase: (b.activo || b.estado === 'ACTIVO') ? 'badge-green' : 'badge-gray'
    }));
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  get bodegasFiltradas(): BodegaVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.bodegas.filter(b =>
      b.nombre.toLowerCase().includes(texto) ||
      b.ciudad.toLowerCase().includes(texto) ||
      b.region.toLowerCase().includes(texto)
    );
  }

  get bodegasPaginadas(): BodegaVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.bodegasFiltradas.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.bodegasFiltradas.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get rangoInicio(): number {
    if (this.bodegasFiltradas.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.bodegasFiltradas.length);
  }

  get bodegasActivas(): number {
    return this.bodegas.filter(b => b.estado === 'ACTIVO').length;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) this.paginaActual = pagina;
  }

  abrirModal(): void {
    this.errorModal = '';
    this.mostrarModalNueva = true;
    this.nuevaBodega = { nombre: '', direccion: '', ciudad: '', region: '', capacidadMaxima: 0 };
  }

  cerrarModal(): void {
    if (this.creando) return;
    this.mostrarModalNueva = false;
    this.errorModal = '';
  }

  crearBodega(): void {
    this.errorModal = '';
    if (!this.nuevaBodega.nombre?.trim()) {
      this.errorModal = 'El nombre de la bodega es requerido.';
      return;
    }

    this.creando = true;
    this.bodegasService.crearBodega(this.nuevaBodega).subscribe({
      next: () => {
        this.creando = false;
        this.mostrarModalNueva = false;
        this.cargarBodegas();
      },
      error: (error) => {
        this.creando = false;
        this.errorModal = error.status === 400 ? 'Datos inválidos.' : 'No se pudo crear la bodega.';
      }
    });
  }
}

import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  gitBranchOutline,
  searchOutline,
  ellipsisHorizontalOutline
} from 'ionicons/icons';
import { RutasService } from '../../services/rutas.service';

export interface RutaVista {
  idRuta: number;
  origen: string;
  destino: string;
  distancia: string;
  zonaCobertura: string;
  estado: string;
  estadoClase: string;
}

@Component({
  selector: 'app-rutas',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './rutas.page.html',
  styleUrls: ['./rutas.page.scss'],
})
export class RutasPage implements OnInit {
  cargando = false;
  mensajeError = '';

  rutas: RutaVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNueva = false;
  creando = false;
  errorModal = '';

  nuevaRuta = {
    origen: '',
    destino: '',
    distanciaKm: 0,
    zonaCobertura: ''
  };

  constructor(private rutasService: RutasService) {
    addIcons({
      'add-outline': addOutline,
      'git-branch-outline': gitBranchOutline,
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
    });
  }

  ngOnInit(): void {
    this.cargarRutas();
  }

  cargarRutas(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.rutasService.listarRutas().subscribe({
      next: (respuesta) => {
        this.rutas = this.normalizar(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando rutas', error);
        this.cargando = false;
        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend.';
          return;
        }
        this.mensajeError = 'No se pudieron cargar las rutas.';
      }
    });
  }

  private normalizar(respuesta: any): RutaVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(r => ({
      idRuta: r.idRuta ?? r.id ?? 0,
      origen: r.origen ?? r.ciudadOrigen ?? 'No informado',
      destino: r.destino ?? r.ciudadDestino ?? 'No informado',
      distancia: r.distanciaKm ? `${r.distanciaKm} km` : (r.distancia ?? 'N/A'),
      zonaCobertura: r.zonaCobertura ?? r.zona ?? 'No especificada',
      estado: r.estado ?? r.activo ? 'ACTIVO' : 'INACTIVO',
      estadoClase: (r.activo || r.estado === 'ACTIVO') ? 'badge-green' : 'badge-gray'
    }));
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  get rutasFiltradas(): RutaVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.rutas.filter(r =>
      r.origen.toLowerCase().includes(texto) ||
      r.destino.toLowerCase().includes(texto) ||
      r.zonaCobertura.toLowerCase().includes(texto)
    );
  }

  get rutasPaginadas(): RutaVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.rutasFiltradas.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.rutasFiltradas.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get rangoInicio(): number {
    if (this.rutasFiltradas.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.rutasFiltradas.length);
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) this.paginaActual = pagina;
  }

  abrirModal(): void {
    this.errorModal = '';
    this.mostrarModalNueva = true;
    this.nuevaRuta = { origen: '', destino: '', distanciaKm: 0, zonaCobertura: '' };
  }

  cerrarModal(): void {
    if (this.creando) return;
    this.mostrarModalNueva = false;
    this.errorModal = '';
  }

  crearRuta(): void {
    this.errorModal = '';
    if (!this.nuevaRuta.origen?.trim() || !this.nuevaRuta.destino?.trim()) {
      this.errorModal = 'Origen y destino son requeridos.';
      return;
    }

    this.creando = true;
    this.rutasService.crearRuta(this.nuevaRuta).subscribe({
      next: () => {
        this.creando = false;
        this.mostrarModalNueva = false;
        this.cargarRutas();
      },
      error: (error) => {
        this.creando = false;
        this.errorModal = error.status === 400 ? 'Datos inválidos.' : 'No se pudo crear la ruta.';
      }
    });
  }
}

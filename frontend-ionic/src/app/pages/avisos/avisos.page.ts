import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  notificationsOutline,
  searchOutline,
  alertCircleOutline,
  warningOutline,
  informationCircleOutline,
  addOutline
} from 'ionicons/icons';
import { AvisosService } from '../../services/avisos.service';

export interface AvisoVista {
  idAviso: number | string;
  titulo: string;
  mensaje: string;
  tipo: string;
  tipoClase: string;
  tipoIcon: string;
  canal: string;
  estado: string;
  estadoClase: string;
  fecha: string;
}

@Component({
  selector: 'app-avisos',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './avisos.page.html',
  styleUrls: ['./avisos.page.scss'],
})
export class AvisosPage implements OnInit {
  cargando = false;
  mensajeError = '';

  avisos: AvisoVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  constructor(private avisosService: AvisosService) {
    addIcons({
      'notifications-outline': notificationsOutline,
      'search-outline': searchOutline,
      'alert-circle-outline': alertCircleOutline,
      'warning-outline': warningOutline,
      'information-circle-outline': informationCircleOutline,
      'add-outline': addOutline,
    });
  }

  ngOnInit(): void {
    this.cargarAvisos();
  }

  cargarAvisos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.avisosService.listarAvisos().subscribe({
      next: (respuesta) => {
        this.avisos = this.normalizar(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando avisos', error);
        this.cargando = false;
        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend.';
          return;
        }
        this.mensajeError = 'No se pudieron cargar los avisos.';
      }
    });
  }

  private normalizar(respuesta: any): AvisoVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(a => {
      const tipo = a.tipo_aviso ?? a.tipo ?? a.nivel ?? 'informacion';
      const tipoNorm = String(tipo).toLowerCase();

      return {
        idAviso: a.id ?? a.idAviso ?? a._id ?? 0,
        titulo: a.asunto ?? a.titulo ?? a.nombre ?? 'Aviso sin título',
        mensaje: a.mensaje ?? a.descripcion ?? '',
        tipo: String(tipo),
        tipoClase: this.obtenerClaseTipo(tipoNorm),
        tipoIcon: this.obtenerIconoTipo(tipoNorm),
        canal: a.canal ?? 'Sistema',
        estado: a.estado_aviso ?? a.estado ?? 'ENVIADO',
        estadoClase: this.obtenerClaseEstado(a.estado_aviso ?? a.estado ?? ''),
        fecha: a.fecha_creacion ?? a.fechaCreacion ?? a.fecha ?? ''
      };
    });
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  private obtenerClaseTipo(tipo: string): string {
    if (tipo.includes('critico') || tipo.includes('crítico') || tipo.includes('error')) return 'badge-red';
    if (tipo.includes('advertencia') || tipo.includes('warning')) return 'badge-yellow';
    return 'badge-purple';
  }

  private obtenerIconoTipo(tipo: string): string {
    if (tipo.includes('critico') || tipo.includes('crítico') || tipo.includes('error')) return 'alert-circle-outline';
    if (tipo.includes('advertencia') || tipo.includes('warning')) return 'warning-outline';
    return 'information-circle-outline';
  }

  private obtenerClaseEstado(estado: string): string {
    const val = estado.toLowerCase();
    if (val.includes('enviado') || val.includes('entregado')) return 'badge-green';
    if (val.includes('pendiente')) return 'badge-yellow';
    if (val.includes('error') || val.includes('fallo')) return 'badge-red';
    return 'badge-gray';
  }

  get avisosFiltrados(): AvisoVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.avisos.filter(a =>
      a.titulo.toLowerCase().includes(texto) ||
      a.mensaje.toLowerCase().includes(texto) ||
      a.tipo.toLowerCase().includes(texto)
    );
  }

  get avisosPaginados(): AvisoVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.avisosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.avisosFiltrados.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get rangoInicio(): number {
    if (this.avisosFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.avisosFiltrados.length);
  }

  get avisosCriticos(): number {
    return this.avisos.filter(a => a.tipoClase === 'badge-red').length;
  }

  get avisosAdvertencia(): number {
    return this.avisos.filter(a => a.tipoClase === 'badge-yellow').length;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) this.paginaActual = pagina;
  }
}

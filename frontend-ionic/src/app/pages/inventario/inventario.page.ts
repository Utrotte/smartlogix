import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cubeOutline,
  searchOutline,
  ellipsisHorizontalOutline,
  warningOutline,
  refreshOutline
} from 'ionicons/icons';
import { InventarioService } from '../../services/inventario.service';

export interface ExistenciaVista {
  idExistencia: number;
  idProducto: number;
  nombreProducto: string;
  idBodega: number;
  nombreBodega: string;
  stockActual: number;
  stockReservado: number;
  stockDisponible: number;
  stockMinimo: number;
  esCritico: boolean;
}

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonIcon],
  templateUrl: './inventario.page.html',
  styleUrls: ['./inventario.page.scss'],
})
export class InventarioPage implements OnInit {
  cargando = false;
  mensajeError = '';

  existencias: ExistenciaVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  constructor(private inventarioService: InventarioService) {
    addIcons({
      'cube-outline': cubeOutline,
      'search-outline': searchOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
      'warning-outline': warningOutline,
      'refresh-outline': refreshOutline,
    });
  }

  ngOnInit(): void {
    this.cargarInventario();
  }

  cargarInventario(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.inventarioService.listarExistencias().subscribe({
      next: (respuesta) => {
        this.existencias = this.normalizar(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando inventario', error);
        this.cargando = false;
        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend.';
          return;
        }
        this.mensajeError = 'No se pudo cargar el inventario.';
      }
    });
  }

  private normalizar(respuesta: any): ExistenciaVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(e => {
      const stockActual = Number(e.stockActual ?? e.stock_actual ?? e.cantidad ?? 0);
      const stockReservado = Number(e.stockReservado ?? e.stock_reservado ?? 0);
      const stockDisponible = Number(e.stockDisponible ?? e.stock_disponible ?? (stockActual - stockReservado));
      const stockMinimo = Number(e.stockMinimo ?? e.stock_minimo ?? 10);

      return {
        idExistencia: e.idExistencia ?? e.id ?? 0,
        idProducto: e.idProducto ?? e.id_producto ?? 0,
        nombreProducto: e.nombreProducto ?? e.producto?.nombre ?? `Producto #${e.idProducto ?? e.id_producto ?? 0}`,
        idBodega: e.idBodega ?? e.id_bodega ?? 0,
        nombreBodega: e.nombreBodega ?? e.bodega?.nombre ?? `Bodega #${e.idBodega ?? e.id_bodega ?? 0}`,
        stockActual,
        stockReservado,
        stockDisponible,
        stockMinimo,
        esCritico: stockActual <= stockMinimo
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

  get existenciasFiltradas(): ExistenciaVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.existencias.filter(e =>
      e.nombreProducto.toLowerCase().includes(texto) ||
      e.nombreBodega.toLowerCase().includes(texto) ||
      String(e.idProducto).includes(texto)
    );
  }

  get existenciasPaginadas(): ExistenciaVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.existenciasFiltradas.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.existenciasFiltradas.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  get rangoInicio(): number {
    if (this.existenciasFiltradas.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.existenciasFiltradas.length);
  }

  get stockCriticoCount(): number {
    return this.existencias.filter(e => e.esCritico).length;
  }

  get totalProductos(): number {
    const ids = new Set(this.existencias.map(e => e.idProducto));
    return ids.size;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) this.paginaActual = pagina;
  }
}

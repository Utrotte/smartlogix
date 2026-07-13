import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  searchOutline,
  ellipsisHorizontalOutline,
  pricetagOutline
} from 'ionicons/icons';
import { ProductosService } from '../../services/productos.service';

export interface ProductoVista {
  idProducto: number;
  nombre: string;
  categoria: string;
  marca: string;
  precio: number;
  stock: number;
  estado: string;
  estadoClase: string;
}

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, IonIcon],
  templateUrl: './productos.page.html',
  styleUrls: ['./productos.page.scss']
})
export class ProductosPage implements OnInit {
  cargando = false;
  mensajeError = '';
  
  productos: ProductoVista[] = [];
  busqueda = '';
  paginaActual = 1;
  itemsPorPagina = 10;

  mostrarModalNuevoProducto = false;
  creadoProducto = false;
  errorModal = '';

  nuevoProducto = {
    nombre: '',
    categoria: '',
    marca: '',
    precio: 0,
    stock: 0,
    estado: 'ACTIVO'
  };

  constructor(private productosService: ProductosService) {
    addIcons({
      'pricetag-outline': pricetagOutline,
      'search-outline': searchOutline,
      'add-outline': addOutline,
      'ellipsis-horizontal-outline': ellipsisHorizontalOutline,
    });
  }

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.productosService.listarProductos().subscribe({
      next: (respuesta) => {
        this.productos = this.normalizarProductos(respuesta);
        this.cargando = false;
        this.paginaActual = 1;
      },
      error: (error) => {
        console.error('Error cargando productos', error);
        this.cargando = false;
        this.mensajeError = 'No se pudieron cargar los productos.';
      }
    });
  }

  private normalizarProductos(respuesta: any): ProductoVista[] {
    const array = this.extraerArray(respuesta);
    return array.map(p => ({
      idProducto: p.idProducto ?? p.id ?? 0,
      nombre: p.nombre ?? p.codigoSku ?? 'Sin nombre',
      categoria: p.categoria ?? p.nombreCategoria ?? 'No especificada',
      marca: p.marca ?? p.nombreMarca ?? 'No especificada',
      precio: Number(p.precioActual ?? p.precio ?? 0),
      stock: Number(p.stock ?? p.cantidad ?? 0),
      estado: p.estado ?? 'ACTIVO',
      estadoClase: `badge-${p.estado === 'ACTIVO' ? 'green' : 'gray'}`
    }));
  }

  private extraerArray(respuesta: any): any[] {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
  }

  get productosFiltrados(): ProductoVista[] {
    const texto = this.busqueda.toLowerCase();
    return this.productos.filter(p =>
      p.nombre.toLowerCase().includes(texto) ||
      p.categoria.toLowerCase().includes(texto) ||
      p.marca.toLowerCase().includes(texto)
    );
  }

  get productosPaginados(): ProductoVista[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.productosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.productosFiltrados.length / this.itemsPorPagina);
  }

  get productosActivos(): number {
    return this.productos.filter(p => p.estado === 'ACTIVO').length;
  }

  get stockCritico(): number {
    return this.productos.filter(p => p.stock < 10).length;
  }

  get totalCategorias(): number {
    const categorias = new Set(this.productos.map(p => p.categoria));
    return categorias.size;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  get rangoInicioProductos(): number {
    if (this.productosFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFinProductos(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.productosFiltrados.length);
  }

  get paginasProductos(): number[] {
    const arr: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) arr.push(i);
    return arr;
  }

  abrirModalNuevoProducto(): void {
    this.errorModal = '';
    this.mostrarModalNuevoProducto = true;
    this.nuevoProducto = { nombre: '', categoria: '', marca: '', precio: 0, stock: 0, estado: 'ACTIVO' };
  }

  cerrarModalNuevoProducto(): void {
    if (this.creadoProducto) return;
    this.mostrarModalNuevoProducto = false;
    this.errorModal = '';
  }

  crearNuevoProducto(): void {
    this.errorModal = '';
    if (!this.nuevoProducto.nombre?.trim() || !this.nuevoProducto.precio) {
      this.errorModal = 'Nombre y precio son requeridos.';
      return;
    }

    this.creadoProducto = true;
    this.productosService.crearProducto({
      nombre: this.nuevoProducto.nombre,
      categoria: this.nuevoProducto.categoria,
      marca: this.nuevoProducto.marca,
      precioActual: Number(this.nuevoProducto.precio),
      stock: Number(this.nuevoProducto.stock),
      estado: this.nuevoProducto.estado
    }).subscribe({
      next: () => {
        this.creadoProducto = false;
        this.mostrarModalNuevoProducto = false;
        this.cargarProductos();
      },
      error: (error) => {
        this.creadoProducto = false;
        this.errorModal = error.status === 400 ? 'Datos inválidos.' : 'No se pudo crear el producto.';
      }
    });
  }
}

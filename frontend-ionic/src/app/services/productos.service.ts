import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  constructor(private api: ApiService) {}

  listarProductos(): Observable<any> {
    return this.api.get('/catalogo/productos');
  }

  crearProducto(datos: any): Observable<any> {
    return this.api.post('/catalogo/productos', datos);
  }

  obtenerProducto(id: number): Observable<any> {
    return this.api.get(`/catalogo/productos/${id}`);
  }

  actualizarProducto(id: number, datos: any): Observable<any> {
    return this.api.post(`/catalogo/productos/${id}`, datos);
  }
}

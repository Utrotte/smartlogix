import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  constructor(private api: ApiService) {}

  listarExistencias(): Observable<any> {
    return this.api.get('/inventario/existencias');
  }

  crearExistencia(datos: any): Observable<any> {
    return this.api.post('/inventario/existencias', datos);
  }

  listarMovimientos(): Observable<any> {
    return this.api.get('/inventario/movimientos');
  }
}

import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BodegasService {
  constructor(private api: ApiService) {}

  listarBodegas(): Observable<any> {
    return this.api.get('/bodegas');
  }

  crearBodega(datos: any): Observable<any> {
    return this.api.post('/bodegas', datos);
  }

  obtenerBodega(id: number): Observable<any> {
    return this.api.get(`/bodegas/${id}`);
  }
}

import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AvisosService {
  constructor(private api: ApiService) {}

  listarAvisos(): Observable<any> {
    return this.api.get('/avisos');
  }

  crearAviso(datos: any): Observable<any> {
    return this.api.post('/avisos', datos);
  }

  obtenerAviso(id: number): Observable<any> {
    return this.api.get(`/avisos/${id}`);
  }
}

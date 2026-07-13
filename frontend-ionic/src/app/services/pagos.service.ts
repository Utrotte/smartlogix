import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PagosService {
  constructor(private api: ApiService) {}

  listarPagos(): Observable<any> {
    return this.api.get('/pagos');
  }

  crearPago(datos: any): Observable<any> {
    return this.api.post('/pagos', datos);
  }

  validarPago(idPago: number): Observable<any> {
    return this.api.post(`/pagos/${idPago}/validaciones`, {});
  }

  cambiarEstadoPago(idPago: number, idEstadoPago: number): Observable<any> {
    return this.api.post(`/pagos/${idPago}/estado/${idEstadoPago}`, {});
  }
}

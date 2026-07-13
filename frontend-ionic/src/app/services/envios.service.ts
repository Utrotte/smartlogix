import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EnviosService {
  constructor(private api: ApiService) {}

  listarEnvios(): Observable<any> {
    return this.api.get('/envios');
  }

  crearEnvio(datos: any): Observable<any> {
    return this.api.post('/envios', datos);
  }

  obtenerEnvio(id: number): Observable<any> {
    return this.api.get(`/envios/${id}`);
  }

  obtenerEnviosPorPedido(idPedido: number): Observable<any> {
    return this.api.get(`/envios/pedido/${idPedido}`);
  }

  cambiarEstadoEnvio(idEnvio: number, idEstadoEnvio: number): Observable<any> {
    return this.api.post(`/envios/${idEnvio}/estado/${idEstadoEnvio}`, {});
  }

  obtenerSeguimientos(idEnvio: number): Observable<any> {
    return this.api.get(`/envios/${idEnvio}/seguimientos`);
  }
}

import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  constructor(private api: ApiService) {}

  listarClientes(): Observable<any> {
    return this.api.get('/clientes');
  }

  crearCliente(datos: any): Observable<any> {
    return this.api.post('/clientes', datos);
  }

  obtenerCliente(id: number): Observable<any> {
    return this.api.get(`/clientes/${id}`);
  }

  actualizarCliente(id: number, datos: any): Observable<any> {
    return this.api.post(`/clientes/${id}`, datos);
  }
}

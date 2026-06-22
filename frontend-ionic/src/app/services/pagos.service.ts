import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PagosService {
  constructor(private api: ApiService) {}

  listarPagos(): Observable<any[]> {
    return this.api.get<any[]>('/pagos');
  }
}

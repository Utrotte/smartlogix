import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EnviosService {
  constructor(private api: ApiService) {}

  listarEnvios(): Observable<any[]> {
    return this.api.get<any[]>('/envios');
  }
}

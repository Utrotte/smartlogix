import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = '/api';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  get<T>(endpoint: string, params?: Record<string, string | number>): Observable<T> {
    const headers = this.getAuthHeaders();
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(k => httpParams = httpParams.set(k, String(params[k])));
    }
    return this.http.get<T>(this.base + endpoint, { headers, params: httpParams });
  }

  post<T>(endpoint: string, body: any): Observable<T> {
    const headers = this.getAuthHeaders();
    return this.http.post<T>(this.base + endpoint, body, { headers });
  }

  /**
   * Public POST that does not include Authorization header.
   * Use for login or public endpoints that must not include an auth token.
   */
  postPublic<T>(endpoint: string, body: any): Observable<T> {
    return this.http.post<T>(this.base + endpoint, body);
  }

}

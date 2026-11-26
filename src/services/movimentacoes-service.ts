import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export type TipoMov = 'receita' | 'despesa';

export interface Movimentacao {
  _id?: string;
  descricao: string;
  valor: number;
  tipo: TipoMov;
  categoria: string;
  data: string; // ISO
}

export interface Saldo {
  receitas: number;
  despesas: number;
  saldo: number;
}

export interface TotalCategoria {
  categoria: string;
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class MovimentacoesService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/movimentacoes';

  listar(tipo?: string, categoria?: string): Observable<Movimentacao[]> {
    let params = new HttpParams();
    if (tipo) params = params.set('tipo', tipo);
    if (categoria) params = params.set('categoria', categoria);
    return this.http.get<Movimentacao[]>(this.base, { params });
  }

  buscarPorId(id: string): Observable<Movimentacao> {
    return this.http.get<Movimentacao>(`${this.base}/${id}`);
  }

  criar(mov: Movimentacao): Observable<Movimentacao> {
    return this.http.post<Movimentacao>(this.base, mov);
  }

  atualizar(id: string, mov: Partial<Movimentacao>): Observable<Movimentacao> {
    return this.http.patch<Movimentacao>(`${this.base}/${id}`, mov);
  }

  excluir(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }

  saldo(): Observable<Saldo> {
    return this.http.get<Saldo>(`${this.base}/saldo`);
  }

  porCategoria(tipo?: string): Observable<TotalCategoria[]> {
    let params = new HttpParams();
    if (tipo) params = params.set('tipo', tipo);
    return this.http.get<TotalCategoria[]>(`${this.base}/por-categoria`, { params });
  }
}

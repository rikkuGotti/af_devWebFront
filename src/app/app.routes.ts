import { Routes } from '@angular/router';
import { Movimentacoes } from './movimentacoes/movimentacoes';

export const routes: Routes = [
  { path: '', component: Movimentacoes },
  { path: '**', redirectTo: '' },
];
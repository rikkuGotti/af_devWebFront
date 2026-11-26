import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Movimentacao,
  MovimentacoesService,
  Saldo,
  TipoMov,
  TotalCategoria,
} from '../services/movimentacoes-service';

const CORES = ['#2e86de', '#e67e22', '#27ae60', '#8e44ad', '#e74c3c', '#16a085', '#f1c40f', '#7f8c8d'];

@Component({
  selector: 'app-movimentacoes',
  imports: [FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './movimentacoes.html',
  styleUrl: './movimentacoes.css',
})
export class Movimentacoes implements OnInit {
  private api = inject(MovimentacoesService);
  // Projeto zoneless: avisa o Angular para atualizar a tela após respostas da API
  private cdr = inject(ChangeDetectorRef);

  readonly categorias = ['Salário', 'Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde', 'Educação', 'Outros'];

  movimentacoes: Movimentacao[] = [];
  saldo: Saldo = { receitas: 0, despesas: 0, saldo: 0 };
  fatias: { categoria: string; total: number; cor: string; percentual: number }[] = [];
  pizza = 'transparent';

  carregando = false;
  salvando = false;
  erro = '';

  filtroTipo = '';
  filtroCategoria = '';

  editandoId: string | null = null;
  descricao = '';
  valor: number | null = null;
  tipo: TipoMov = 'despesa';
  categoria = '';
  data = this.hoje();

  ngOnInit() {
    this.carregarTudo();
  }

  private hoje(): string {
    return new Date().toISOString().substring(0, 10);
  }

  carregarTudo() {
    this.carregar();
    this.carregarSaldo();
    this.carregarGrafico();
  }

  carregar() {
    this.carregando = true;
    this.api.listar(this.filtroTipo, this.filtroCategoria).subscribe({
      next: (xs) => {
        this.movimentacoes = xs;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.erro = e.message ?? 'Falha ao carregar';
        this.carregando = false;
        this.cdr.markForCheck();
      },
    });
  }

  carregarSaldo() {
    this.api.saldo().subscribe({
      next: (s) => {
        this.saldo = s;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.erro = e.message ?? 'Falha ao carregar saldo';
        this.cdr.markForCheck();
      },
    });
  }

  carregarGrafico() {
    this.api.porCategoria('despesa').subscribe({
      next: (dados: TotalCategoria[]) => {
        this.montarPizza(dados);
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.erro = e.message ?? 'Falha ao carregar gráfico';
        this.cdr.markForCheck();
      },
    });
  }

  private montarPizza(dados: TotalCategoria[]) {
    const soma = dados.reduce((acc, d) => acc + d.total, 0);
    let inicio = 0;
    const partes: string[] = [];
    this.fatias = dados.map((d, i) => {
      const percentual = soma ? (d.total / soma) * 100 : 0;
      const cor = CORES[i % CORES.length];
      partes.push(`${cor} ${inicio}% ${inicio + percentual}%`);
      inicio += percentual;
      return { categoria: d.categoria, total: d.total, cor, percentual };
    });
    this.pizza = partes.length ? `conic-gradient(${partes.join(', ')})` : 'transparent';
  }

  aplicarFiltros() {
    this.carregar();
  }

  limparFiltros() {
    this.filtroTipo = '';
    this.filtroCategoria = '';
    this.carregar();
  }

  salvar() {
    if (!this.descricao || this.valor == null || !this.categoria || !this.data) return;

    const mov: Movimentacao = {
      descricao: this.descricao,
      valor: Number(this.valor),
      tipo: this.tipo,
      categoria: this.categoria,
      data: this.data,
    };

    this.salvando = true;
    this.erro = '';

    const requisicao = this.editandoId
      ? this.api.atualizar(this.editandoId, mov)
      : this.api.criar(mov);

    requisicao.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.salvando = false;
        this.carregarTudo();
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.erro = e.error?.error ?? e.message ?? 'Falha ao salvar';
        this.salvando = false;
        this.cdr.markForCheck();
      },
    });
  }

  editar(m: Movimentacao) {
    this.editandoId = m._id ?? null;
    this.descricao = m.descricao;
    this.valor = m.valor;
    this.tipo = m.tipo;
    this.categoria = m.categoria;
    this.data = m.data.substring(0, 10);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicao() {
    this.editandoId = null;
    this.descricao = '';
    this.valor = null;
    this.tipo = 'despesa';
    this.categoria = '';
    this.data = this.hoje();
  }

  excluir(id?: string) {
    if (!id || !confirm('Excluir esta movimentação?')) return;
    this.api.excluir(id).subscribe({
      next: () => this.carregarTudo(),
      error: (e) => {
        this.erro = e.message ?? 'Falha ao excluir';
        this.cdr.markForCheck();
      },
    });
  }
}
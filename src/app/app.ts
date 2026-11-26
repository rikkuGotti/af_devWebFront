import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <header class="topo"><h1>Gestor Financeiro Pessoal</h1></header>
    <main><router-outlet /></main>
  `,
  styles: [
    `
      .topo { background: #0f3d5e; color: #fff; padding: 12px 24px; }
      .topo h1 { margin: 0; font-size: 1.4rem; }
      main { max-width: 960px; margin: 0 auto; padding: 16px; font-family: system-ui, sans-serif; }
    `,
  ],
})
export class App {}
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Componente: Controles de Paginación
 * 
 * Responsabilidades:
 * - Mostrar botones de navegación
 * - Indicador de página actual
 * - Input para ir a página específica
 * - Selector de items por página
 */
@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pagination">
      <!-- Selector de items por página -->
      <div class="page-size">
        <label for="pageSize">Items por página:</label>
        <select id="pageSize" [value]="pageSize" (change)="onPageSizeChange($event)">
          <option value="5">5</option>
          <option value="10">10</option>
          <option value="25">25</option>
          <option value="50">50</option>
        </select>
      </div>

      <!-- Botones de navegación -->
      <div class="nav-buttons">
        <button
          class="btn"
          (click)="previousPage()"
          [disabled]="!canGoPrevious"
          title="Página anterior"
        >
          ← Anterior
        </button>

        <div class="page-info">
          Página
          <input
            type="number"
            class="page-input"
            [value]="currentPage"
            (change)="onPageInputChange($event)"
            [min]="1"
            [max]="totalPages"
          />
          de <strong>{{ totalPages }}</strong>
        </div>

        <button
          class="btn"
          (click)="nextPage()"
          [disabled]="!canGoNext"
          title="Siguiente página"
        >
          Siguiente →
        </button>
      </div>

      <!-- Información -->
      <div class="info">
        Total: <strong>{{ totalItems }}</strong> registros
      </div>
    </div>
  `,
  styles: [`
    .pagination {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: #f9f9f9;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,.08);
      flex-wrap: wrap;
    }

    .page-size {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .page-size label {
      font-size: 14px;
      font-weight: 500;
    }

    .page-size select {
      padding: 6px 8px;
      border: 1px solid rgba(0,0,0,.12);
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
    }

    .nav-buttons {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn {
      padding: 8px 12px;
      border: 1px solid #8e6cc6;
      background: #fff;
      color: #8e6cc6;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn:hover:not(:disabled) {
      background: #8e6cc6;
      color: #fff;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      color: #999;
      border-color: #ccc;
    }

    .page-info {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
    }

    .page-input {
      width: 50px;
      padding: 6px 8px;
      border: 1px solid rgba(0,0,0,.12);
      border-radius: 6px;
      text-align: center;
      font-size: 14px;
    }

    .page-input:focus {
      outline: none;
      border-color: #8e6cc6;
      box-shadow: 0 0 0 2px rgba(142, 108, 198, 0.1);
    }

    .info {
      font-size: 14px;
      color: #666;
    }

    @media (max-width: 768px) {
      .pagination {
        flex-direction: column;
        align-items: stretch;
      }

      .nav-buttons {
        justify-content: center;
      }

      .page-size {
        justify-content: center;
      }
    }
  `]
})
export class PaginationComponent {
  @Input() currentPage = 1;
  @Input() totalPages = 1;
  @Input() totalItems = 0;
  @Input() pageSize = 10;
  @Output() previousPage$ = new EventEmitter<void>();
  @Output() nextPage$ = new EventEmitter<void>();
  @Output() goToPage$ = new EventEmitter<number>();
  @Output() pageSizeChange$ = new EventEmitter<number>();

  get canGoPrevious(): boolean {
    return this.currentPage > 1;
  }

  get canGoNext(): boolean {
    return this.currentPage < this.totalPages;
  }

  previousPage() {
    this.previousPage$.emit();
  }

  nextPage() {
    this.nextPage$.emit();
  }

  onPageInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const page = parseInt(input.value, 10);

    if (!isNaN(page) && page >= 1 && page <= this.totalPages) {
      this.goToPage$.emit(page);
    }
  }

  onPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const size = parseInt(select.value, 10);
    this.pageSizeChange$.emit(size);
  }
}

import { Injectable, signal } from '@angular/core';

/**
 * Servicio para gestionar paginación
 * 
 * Características:
 * - Signals reactivos
 * - Cálculo automático de total de páginas
 * - Validación de rango
 */
@Injectable({ providedIn: 'root' })
export class PaginationService {
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly totalItems = signal(0);

  readonly totalPages = (() => {
    return Math.ceil(this.totalItems() / this.pageSize());
  });

  get isFirstPage(): boolean {
    return this.currentPage() === 1;
  }

  get isLastPage(): boolean {
    return this.currentPage() >= this.totalPages();
  }

  getOffset(): number {
    return (this.currentPage() - 1) * this.pageSize();
  }

  goToPage(page: number): void {
    const maxPage = this.totalPages();
    const newPage = Math.max(1, Math.min(page, maxPage));
    this.currentPage.set(newPage);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  reset(): void {
    this.currentPage.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(Math.max(1, size));
    this.reset();
  }

  setTotal(total: number): void {
    this.totalItems.set(Math.max(0, total));
    if (this.currentPage() > this.totalPages() && this.totalPages() > 0) {
      this.reset();
    }
  }
}

package com.tienda.reportes.model;

import java.math.BigDecimal;

public class ResumenFinanciero {
  private BigDecimal totalVentas;
  private BigDecimal totalAbonos;
  private BigDecimal saldoPendiente;

  public ResumenFinanciero() {}

  public ResumenFinanciero(BigDecimal totalVentas, BigDecimal totalAbonos, BigDecimal saldoPendiente) {
    this.totalVentas = totalVentas;
    this.totalAbonos = totalAbonos;
    this.saldoPendiente = saldoPendiente;
  }

  public BigDecimal getTotalVentas() { return totalVentas; }
  public BigDecimal getTotalAbonos() { return totalAbonos; }
  public BigDecimal getSaldoPendiente() { return saldoPendiente; }
}

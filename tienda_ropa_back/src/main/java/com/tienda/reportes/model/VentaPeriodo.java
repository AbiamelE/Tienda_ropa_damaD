package com.tienda.reportes.model;

import java.math.BigDecimal;

public class VentaPeriodo {
  private String label;
  private Long cantidad;
  private BigDecimal total;

  public VentaPeriodo() {}

  public VentaPeriodo(String label, Long cantidad, BigDecimal total) {
    this.label = label;
    this.cantidad = cantidad;
    this.total = total;
  }

  public String getLabel() { return label; }
  public Long getCantidad() { return cantidad; }
  public BigDecimal getTotal() { return total; }
}

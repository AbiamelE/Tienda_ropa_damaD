package com.tienda.reportes.model;

import java.math.BigDecimal;

public class VentaPeriodo {
  private String label;
  private Long cantidad;
  private BigDecimal total;
  private BigDecimal abonos;
  private BigDecimal ingresos;

  public VentaPeriodo() {}

  public VentaPeriodo(String label, Long cantidad, BigDecimal total, BigDecimal abonos, BigDecimal ingresos) {
    this.label = label;
    this.cantidad = cantidad;
    this.total = total;
    this.abonos = abonos;
    this.ingresos = ingresos;
  }

  public String getLabel() { return label; }
  public Long getCantidad() { return cantidad; }
  public BigDecimal getTotal() { return total; }
  public BigDecimal getAbonos() { return abonos; }
  public BigDecimal getIngresos() { return ingresos; }
}

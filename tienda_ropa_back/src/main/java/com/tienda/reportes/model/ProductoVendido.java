package com.tienda.reportes.model;

import java.math.BigDecimal;

public class ProductoVendido {
  private Long varianteId;
  private String producto;
  private String talla;
  private String color;
  private Long cantidad;
  private BigDecimal total;

  public ProductoVendido() {}

  public ProductoVendido(Long varianteId, String producto, String talla, String color, Long cantidad, BigDecimal total) {
    this.varianteId = varianteId;
    this.producto = producto;
    this.talla = talla;
    this.color = color;
    this.cantidad = cantidad;
    this.total = total;
  }

  public Long getVarianteId() { return varianteId; }
  public String getProducto() { return producto; }
  public String getTalla() { return talla; }
  public String getColor() { return color; }
  public Long getCantidad() { return cantidad; }
  public BigDecimal getTotal() { return total; }
}

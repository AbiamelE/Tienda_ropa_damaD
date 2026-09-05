package com.tienda.ventas.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.tienda.productos.model.Variante;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "VENTADET")
@IdClass(VentaDetId.class)
public class VentaDet {

  @Id
  @ManyToOne(optional = false)
  @JoinColumn(name = "ID_VENTA")
  @JsonIgnore
  private Venta venta;

  @Id
  @Column(name = "RENGLON", nullable = false)
  private Integer renglon;

  @ManyToOne(optional = false)
  @JoinColumn(name = "ID_VARIANTE")
  private Variante variante;

  @Column(name = "CANTIDAD", nullable = false)
  private Integer cantidad;

  @Column(name = "PRECIO", precision = 12, scale = 2, nullable = false)
  private BigDecimal precio;

  // Getters/Setters
  public Venta getVenta() { return venta; }
  public void setVenta(Venta venta) { this.venta = venta; }
  public Integer getRenglon() { return renglon; }
  public void setRenglon(Integer renglon) { this.renglon = renglon; }
  public Variante getVariante() { return variante; }
  public void setVariante(Variante variante) { this.variante = variante; }
  public Integer getCantidad() { return cantidad; }
  public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
  public BigDecimal getPrecio() { return precio; }
  public void setPrecio(BigDecimal precio) { this.precio = precio; }
}

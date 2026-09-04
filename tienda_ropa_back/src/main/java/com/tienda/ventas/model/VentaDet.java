package com.tienda.ventas.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.tienda.productos.model.Variante;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "VENTADET")
public class VentaDet {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_venta")
  @JsonIgnore
  private Venta venta;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_variante")
  private Variante variante;

  @Column(name = "cantidad", nullable = false)
  private Integer cantidad;

  @Column(name = "precio", precision = 12, scale = 2, nullable = false)
  private BigDecimal precio;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Venta getVenta() { return venta; }
  public void setVenta(Venta venta) { this.venta = venta; }
  public Variante getVariante() { return variante; }
  public void setVariante(Variante variante) { this.variante = variante; }
  public Integer getCantidad() { return cantidad; }
  public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
  public BigDecimal getPrecio() { return precio; }
  public void setPrecio(BigDecimal precio) { this.precio = precio; }
}

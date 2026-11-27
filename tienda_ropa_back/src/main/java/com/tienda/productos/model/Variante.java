package com.tienda.productos.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "VARIANTE")
public class Variante {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_variante")
  private Long id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_producto")
  private Producto producto;

  @Column(name = "talla", length = 20)
  private String talla;

  @Column(name = "color", length = 30)
  private String color;

  @Column(name = "codigo_barras", unique = true, length = 50)
  private String codigoBarras;

  @OneToOne(mappedBy = "variante", fetch = FetchType.EAGER)
  private Inventario inventario;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Producto getProducto() { return producto; }
  public void setProducto(Producto producto) { this.producto = producto; }
  public String getTalla() { return talla; }
  public void setTalla(String talla) { this.talla = talla; }
  public String getColor() { return color; }
  public void setColor(String color) { this.color = color; }
  public String getCodigoBarras() { return codigoBarras; }
  public void setCodigoBarras(String codigoBarras) { this.codigoBarras = codigoBarras; }
  public Inventario getInventario() { return inventario; }
  public void setInventario(Inventario inventario) { this.inventario = inventario; }
}

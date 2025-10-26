package com.tienda.productos.model;

import jakarta.persistence.*;

@Entity
@Table(name = "PRODUCTO")
public class Producto {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_producto")
  private Long id;

  @Column(name = "sku", nullable = false, unique = true, length = 40)
  private String sku;

  @Column(name = "descripcion", nullable = false, length = 200)
  private String descripcion;

  @ManyToOne
  @JoinColumn(name = "id_familia")
  private Familia familia;

  @Column(name = "activo")
  private Boolean activo;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getSku() { return sku; }
  public void setSku(String sku) { this.sku = sku; }
  public String getDescripcion() { return descripcion; }
  public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
  public Familia getFamilia() { return familia; }
  public void setFamilia(Familia familia) { this.familia = familia; }
  public Boolean getActivo() { return activo; }
  public void setActivo(Boolean activo) { this.activo = activo; }
}

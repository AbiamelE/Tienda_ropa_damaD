package com.tienda.productos.model;

import jakarta.persistence.*;

@Entity
@Table(name = "FAMILIA")
public class Familia {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_familia")
  private Long id;

  @Column(name = "nombre", nullable = false, length = 80)
  private String nombre;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getNombre() { return nombre; }
  public void setNombre(String nombre) { this.nombre = nombre; }
}

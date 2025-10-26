package com.tienda.usuarios.model;

import jakarta.persistence.*;

@Entity
@Table(name = "ROL")
public class Rol {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_rol")
  private Long id;

  @Column(name = "nombre", length = 60, nullable = false, unique = true)
  private String nombre;

  // getters/setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getNombre() { return nombre; }
  public void setNombre(String nombre) { this.nombre = nombre; }
}

package com.tienda.clientes.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "CLIENTE")
public class Cliente {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_cliente")
  private Long id;

  @Column(name = "nombre", length = 120, nullable = false)
  private String nombre;

  @Column(name = "telefono", length = 30)
  private String telefono;

  @Column(name = "email", length = 120)
  private String email;

  @Column(name = "estatus", length = 12)
  private String estatus;

  @Column(name = "fecha_registro")
  private LocalDate fechaRegistro;

  // ---- Getters/Setters ----
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }

  public String getNombre() { return nombre; }
  public void setNombre(String nombre) { this.nombre = nombre; }

  public String getTelefono() { return telefono; }
  public void setTelefono(String telefono) { this.telefono = telefono; }

  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }

  public String getEstatus() { return estatus; }
  public void setEstatus(String estatus) { this.estatus = estatus; }

  public LocalDate getFechaRegistro() { return fechaRegistro; }
  public void setFechaRegistro(LocalDate fechaRegistro) { this.fechaRegistro = fechaRegistro; }
}

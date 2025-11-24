package com.tienda.usuarios.model;

import jakarta.persistence.*;

@Entity
@Table(name = "USUARIO")
public class Usuario {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_usuario")
  private Long id;

  @Column(name = "nombre", length = 120, nullable = false)
  private String nombre;

  @Column(name = "email", length = 160, nullable = false, unique = true)
  private String email;

  @Column(name = "hash_pwd", length = 255, nullable = false)
  private String hashPwd;

  @Column(name = "activo")
  private Boolean activo;

  // getters/setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getNombre() { return nombre; }
  public void setNombre(String nombre) { this.nombre = nombre; }
  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }
  public String getHashPwd() { return hashPwd; }
  public void setHashPwd(String hashPwd) { this.hashPwd = hashPwd; }
  public Boolean getActivo() { return activo; }
  public void setActivo(Boolean activo) { this.activo = activo; }
}

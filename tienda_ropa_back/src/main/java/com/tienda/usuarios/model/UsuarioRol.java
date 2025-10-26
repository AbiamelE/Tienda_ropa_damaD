package com.tienda.usuarios.model;

import jakarta.persistence.*;

@Entity
@Table(name = "USUARIOROL")
public class UsuarioRol {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_usuario_rol")
  private Long id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_usuario")
  private Usuario usuario;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_rol")
  private Rol rol;

  // getters/setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Usuario getUsuario() { return usuario; }
  public void setUsuario(Usuario usuario) { this.usuario = usuario; }
  public Rol getRol() { return rol; }
  public void setRol(Rol rol) { this.rol = rol; }
}

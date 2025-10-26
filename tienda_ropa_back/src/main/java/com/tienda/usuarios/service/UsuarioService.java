package com.tienda.usuarios.service;

import com.tienda.usuarios.dao.*;
import com.tienda.usuarios.model.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; // requiere spring-security-crypto
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UsuarioService {

  private final UsuarioRepository usuarioRepo;
  private final RolRepository rolRepo;
  private final UsuarioRolRepository usuarioRolRepo;
  private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(); // para hash

  public UsuarioService(UsuarioRepository usuarioRepo, RolRepository rolRepo, UsuarioRolRepository usuarioRolRepo) {
    this.usuarioRepo = usuarioRepo;
    this.rolRepo = rolRepo;
    this.usuarioRolRepo = usuarioRolRepo;
  }

  // ------- Usuarios -------
  @Transactional(readOnly = true)
  public List<Usuario> listarUsuarios() { return usuarioRepo.findAll(); }

  @Transactional
  public Usuario crearUsuario(Usuario u, String passwordPlano) {
    if (u.getEmail() != null && usuarioRepo.existsByEmail(u.getEmail())) {
      throw new IllegalArgumentException("Email ya registrado");
    }
    u.setActivo(u.getActivo() == null ? Boolean.TRUE : u.getActivo());
    if (passwordPlano == null || passwordPlano.isBlank()) {
      throw new IllegalArgumentException("Password requerido");
    }
    u.setHashPwd(encoder.encode(passwordPlano)); // guarda hash
    return usuarioRepo.save(u);
  }

  @Transactional
  public Usuario actualizarUsuario(Long id, Usuario cambios) {
    Usuario db = usuarioRepo.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    if (cambios.getNombre() != null) db.setNombre(cambios.getNombre());
    if (cambios.getEmail() != null) db.setEmail(cambios.getEmail());
    if (cambios.getActivo() != null) db.setActivo(cambios.getActivo());
    return usuarioRepo.save(db);
  }

  @Transactional
  public void actualizarPassword(Long id, String passwordPlano) {
    if (passwordPlano == null || passwordPlano.isBlank()) {
      throw new IllegalArgumentException("Password requerido");
    }
    Usuario db = usuarioRepo.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    db.setHashPwd(encoder.encode(passwordPlano));
    usuarioRepo.save(db);
  }

  @Transactional
  public void eliminarUsuario(Long id) { usuarioRepo.deleteById(id); }

  // ------- Roles -------
  @Transactional(readOnly = true)
  public List<Rol> listarRoles() { return rolRepo.findAll(); }

  @Transactional
  public Rol crearRol(Rol r) { return rolRepo.save(r); }

  // ------- Asignación de roles -------
  @Transactional
  public void asignarRol(Long idUsuario, Long idRol) {
    Usuario u = usuarioRepo.findById(idUsuario)
        .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    Rol r = rolRepo.findById(idRol)
        .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado"));

    UsuarioRol ur = new UsuarioRol();
    ur.setUsuario(u); ur.setRol(r);
    usuarioRolRepo.save(ur);
  }

  @Transactional(readOnly = true)
  public List<UsuarioRol> rolesDeUsuario(Long idUsuario) {
    return usuarioRolRepo.findByUsuarioId(idUsuario);
  }

  @Transactional
  public void quitarRol(Long idUsuario, Long idRol) {
    usuarioRolRepo.deleteByUsuarioIdAndRolId(idUsuario, idRol);
  }
}

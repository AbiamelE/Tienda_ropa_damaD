package com.tienda.usuarios.service;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.tienda.usuarios.dao.RolRepository;
import com.tienda.usuarios.dao.UsuarioRepository;
import com.tienda.usuarios.dao.UsuarioRolRepository;
import com.tienda.usuarios.model.Rol;
import com.tienda.usuarios.model.Usuario;
import com.tienda.usuarios.model.UsuarioRol;

import java.util.List;

@Service
public class UsuarioService {

  private final UsuarioRepository usuarioRepo;
  private final RolRepository rolRepo;
  private final UsuarioRolRepository usuarioRolRepo;

  public UsuarioService(UsuarioRepository usuarioRepo, RolRepository rolRepo, UsuarioRolRepository usuarioRolRepo) {
    this.usuarioRepo = usuarioRepo;
    this.rolRepo = rolRepo;
    this.usuarioRolRepo = usuarioRolRepo;
  }

  // -------- Usuarios --------
  @Transactional(readOnly = true)
  public List<Usuario> listarUsuarios() {
    return usuarioRepo.findAllNative();
  }

  @Transactional
  public Usuario crearUsuario(Usuario u, String passwordPlano) {
    if (u.getEmail() != null && usuarioRepo.existsByEmailNative(u.getEmail()) == 1) {
      throw new IllegalArgumentException("Email ya registrado");
    }
    if (passwordPlano == null || passwordPlano.isBlank()) {
      throw new IllegalArgumentException("Password requerido");
    }
    u.setActivo(u.getActivo() == null ? Boolean.TRUE : u.getActivo());
    u.setPassword(passwordPlano);
    return usuarioRepo.save(u);
  }

  @Transactional
  public Usuario actualizarUsuario(Long id, Usuario cambios) {
    Usuario db = usuarioRepo.findActivoById(id)
        .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    String nombre = (cambios.getNombre() != null) ? cambios.getNombre() : db.getNombre();
    String email  = (cambios.getEmail()  != null) ? cambios.getEmail()  : db.getEmail();
    Boolean activo = (cambios.getActivo()!= null) ? cambios.getActivo() : db.getActivo();

    usuarioRepo.updateUsuarioNative(id, nombre, email, activo);
    return usuarioRepo.findActivoById(id).orElseThrow();
  }

  @Transactional
  public void actualizarPassword(Long id, String passwordPlano) {
    if (passwordPlano == null || passwordPlano.isBlank()) {
      throw new IllegalArgumentException("Password requerido");
    }
    usuarioRepo.findActivoById(id)
        .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    usuarioRepo.updatePasswordNative(id, passwordPlano);
  }

@Transactional
  public void setPasswordGeneric(String passwordGenerico) {
    if (passwordGenerico == null || passwordGenerico.isBlank()) {
      throw new IllegalArgumentException("Password genérico requerido");
    }
    usuarioRepo.updateAllPasswordsNative(passwordGenerico);
  }

  @Transactional
  public void eliminarUsuario(Long id) {
    usuarioRepo.findActivoById(id).orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    usuarioRepo.deleteByIdNative(id);
  }

  // -------- Roles --------
  @Transactional(readOnly = true)
  public List<Rol> listarRoles() {
    return rolRepo.findAllNative();
  }

  @Transactional
  public Rol crearRol(Rol r) {
    return rolRepo.save(r);
  }

  // -------- Asignación de roles --------
  @Transactional
  public void asignarRol(Long idUsuario, Long idRol) {
    // valida existencia 
    usuarioRepo.findActivoById(idUsuario)
        .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    rolRepo.findById(idRol)
        .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado"));
    // evitar duplicado
    if (usuarioRolRepo.existsUsuarioRolNative(idUsuario, idRol) == 1) {
      return; 
    }

    Usuario u = new Usuario(); u.setId(idUsuario);
    Rol r = new Rol(); r.setId(idRol);
    UsuarioRol ur = new UsuarioRol();
    ur.setUsuario(u);
    ur.setRol(r);
    usuarioRolRepo.save(ur);
  }

  @Transactional(readOnly = true)
  public List<UsuarioRol> rolesDeUsuario(Long idUsuario) {
    return usuarioRolRepo.findByUsuarioId(idUsuario);
  }

  @Transactional(readOnly = true)
  public List<String> nombresRolesDeUsuario(Long idUsuario) {
    return usuarioRolRepo.nombresRolesPorUsuario(idUsuario);
  }

  @Transactional
  public void quitarRol(Long idUsuario, Long idRol) {
    usuarioRolRepo.deleteByUsuarioIdAndRolIdNative(idUsuario, idRol);
  }

  // -------- Login --------
  @Transactional(readOnly = true)
  public Usuario validarLoginPorId(Long idUsuario, String passwordPlano) {
    Usuario u = usuarioRepo.findActivoById(idUsuario)
        .orElseThrow(() -> new IllegalArgumentException("Usuario o password inválidos"));
    if (!passwordPlano.equals(u.getPassword())) {
      throw new IllegalArgumentException("Usuario o password inválidos");
    }
    return u;
  }
}

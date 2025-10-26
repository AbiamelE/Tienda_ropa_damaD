package com.tienda.usuarios.controller;

import com.tienda.usuarios.model.*;
import com.tienda.usuarios.service.UsuarioService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

  private final UsuarioService service;
  public UsuarioController(UsuarioService service){ this.service = service; }

  // ---- Usuarios ----
  @GetMapping
  public List<Usuario> listarUsuarios(){ return service.listarUsuarios(); }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Usuario crearUsuario(@RequestBody Usuario u,
                              @RequestParam String password){
    return service.crearUsuario(u, password);
  }

  @PutMapping("/{id}")
  public Usuario actualizarUsuario(@PathVariable Long id, @RequestBody Usuario u){
    return service.actualizarUsuario(id, u);
  }

  @PostMapping("/{id}/password")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void actualizarPassword(@PathVariable Long id, @RequestParam String password){
    service.actualizarPassword(id, password);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void eliminarUsuario(@PathVariable Long id){
    service.eliminarUsuario(id);
  }

  // ---- Roles ----
  @GetMapping("/roles")
  public List<Rol> listarRoles(){ return service.listarRoles(); }

  @PostMapping("/roles")
  @ResponseStatus(HttpStatus.CREATED)
  public Rol crearRol(@RequestBody Rol r){ return service.crearRol(r); }

  // ---- Asignación de roles ----
  @PostMapping("/{idUsuario}/roles/{idRol}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void asignarRol(@PathVariable Long idUsuario, @PathVariable Long idRol){
    service.asignarRol(idUsuario, idRol);
  }

  @GetMapping("/{idUsuario}/roles")
  public List<UsuarioRol> rolesDeUsuario(@PathVariable Long idUsuario){
    return service.rolesDeUsuario(idUsuario);
  }

  @DeleteMapping("/{idUsuario}/roles/{idRol}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void quitarRol(@PathVariable Long idUsuario, @PathVariable Long idRol){
    service.quitarRol(idUsuario, idRol);
  }
}

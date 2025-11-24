package com.tienda.login.controller;

import com.tienda.usuarios.model.Usuario;
import com.tienda.usuarios.service.UsuarioService;
import org.springframework.web.bind.annotation.*;

record LoginIdRequest(Long idUsuario, String password) {}
record LoginResponse(Long id, String nombre, String email) {}

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
  private final UsuarioService service;
  public AuthController(UsuarioService service){ this.service = service; }

  @PostMapping("/login")
  public LoginResponse login(@RequestBody LoginIdRequest req){
    Usuario u = service.validarLoginPorId(req.idUsuario(), req.password());
    return new LoginResponse(u.getId(), u.getNombre(), u.getEmail());
  }
}

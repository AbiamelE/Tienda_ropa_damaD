package com.tienda.login.controller;

import com.tienda.config.JwtTokenProvider;
import com.tienda.usuarios.model.Usuario;
import com.tienda.usuarios.service.UsuarioService;
import org.springframework.web.bind.annotation.*;

record LoginIdRequest(Long idUsuario, String password) {}
record LoginResponse(Long id, String nombre, String email, String token, java.util.List<String> roles) {}

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final UsuarioService service;
  private final JwtTokenProvider jwt;

  public AuthController(UsuarioService service, JwtTokenProvider jwt){
    this.service = service;
    this.jwt = jwt;
  }

  @PostMapping("/login")
  public LoginResponse login(@RequestBody LoginIdRequest req){
    Usuario u = service.validarLoginPorId(req.idUsuario(), req.password());
    var roles = service.nombresRolesDeUsuario(u.getId());
    String token = jwt.generateToken(u.getId(), u.getNombre(), roles);
    return new LoginResponse(u.getId(), u.getNombre(), u.getEmail(), token, roles);
  }
}

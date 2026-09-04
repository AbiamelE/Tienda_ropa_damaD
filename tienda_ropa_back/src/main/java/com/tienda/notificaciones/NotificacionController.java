package com.tienda.notificaciones;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notificaciones")
public class NotificacionController {

  private final NotificacionService service;

  public NotificacionController(NotificacionService service) { this.service = service; }

  @GetMapping
  public ResponseEntity<List<NotificacionDto>> listar() {
    return ResponseEntity.ok(service.getNotificaciones());
  }

  @GetMapping("/contar")
  public ResponseEntity<Integer> contar() {
    return ResponseEntity.ok(service.contar());
  }
}

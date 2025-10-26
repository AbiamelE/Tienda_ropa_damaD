package com.tienda.ventas.controller;

import com.tienda.ventas.model.Venta;
import com.tienda.ventas.service.VentaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ventas")
public class VentaController {

  private final VentaService service;

  public VentaController(VentaService service) {
    this.service = service;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Long crear(@RequestBody Venta venta) {
    return service.registrarVenta(venta);
  }

  @GetMapping("/{id}")
  public Venta obtener(@PathVariable Long id) {
    return service.obtenerVenta(id);
  }
}

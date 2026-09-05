package com.tienda.ventas.controller;

import com.tienda.ventas.model.Venta;
import com.tienda.ventas.service.VentaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.format.annotation.DateTimeFormat;
import java.time.LocalDate;
import java.util.List;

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

  @GetMapping("/buscar")
  public List<Venta> buscarPorFechas(
      @RequestParam(name = "fecha", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
      @RequestParam(name = "desde", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
      @RequestParam(name = "hasta", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
    return service.buscarPorFechas(fecha, desde, hasta);
  }

  @GetMapping("/{id}")
  public Venta obtener(@PathVariable Long id) {
    return service.obtenerVenta(id);
  }
}

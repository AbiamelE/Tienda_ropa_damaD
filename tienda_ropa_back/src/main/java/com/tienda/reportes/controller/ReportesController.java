package com.tienda.reportes.controller;

import com.tienda.reportes.model.ClienteFrecuente;
import com.tienda.reportes.model.ProductoVendido;
import com.tienda.reportes.model.ResumenFinanciero;
import com.tienda.reportes.model.VentaPeriodo;
import com.tienda.reportes.service.ReportesService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reportes")
public class ReportesController {

  private final ReportesService service;

  public ReportesController(ReportesService service) { this.service = service; }

  @GetMapping("/ventas-por-periodo")
  public ResponseEntity<List<VentaPeriodo>> ventasPorPeriodo(
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin,
      @RequestParam(defaultValue = "MENSUAL") String periodo) {
    return ResponseEntity.ok(service.ventasPorPeriodo(fechaInicio, fechaFin, periodo));
  }

  @GetMapping("/productos-mas-vendidos")
  public ResponseEntity<List<ProductoVendido>> productosMasVendidos(
      @RequestParam(defaultValue = "10") int limite) {
    return ResponseEntity.ok(service.productosMasVendidos(limite));
  }

  @GetMapping("/clientes-frecuentes")
  public ResponseEntity<List<ClienteFrecuente>> clientesFrecuentes(
      @RequestParam(defaultValue = "10") int limite) {
    return ResponseEntity.ok(service.clientesFrecuentes(limite));
  }

  @GetMapping("/resumen-financiero")
  public ResponseEntity<ResumenFinanciero> resumenFinanciero(
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {
    return ResponseEntity.ok(service.resumenFinanciero(fechaInicio, fechaFin));
  }
}

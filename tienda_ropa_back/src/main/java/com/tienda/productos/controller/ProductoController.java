package com.tienda.productos.controller;

import com.tienda.productos.model.*;
import com.tienda.productos.service.ProductoService;
import com.tienda.ventas.model.MovimientoInv;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

  private final ProductoService service;

  public ProductoController(ProductoService service) {
    this.service = service;
  }

  // PRODUCTOS
  @GetMapping
  public List<Producto> listarProductos() { return service.listarProductos(); }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Producto crearProducto(@RequestBody Producto p) { return service.crearProducto(p); }

  // VARIANTES
  @GetMapping("/{idProducto}/variantes")
  public List<Variante> listarVariantes(@PathVariable Long idProducto) {
    return service.listarVariantes(idProducto);
  }

  @PostMapping("/{idProducto}/variantes")
  @ResponseStatus(HttpStatus.CREATED)
  public Variante crearVariante(@PathVariable Long idProducto,
                                @RequestBody Variante v,
                                @RequestParam(name="stockInicial", required=false) Integer stockInicial) {
    return service.crearVariante(idProducto, v, stockInicial);
  }

  // INVENTARIO
  @PostMapping("/inventario/{idVariante}/ajustar")
  public Inventario ajustarStock(@PathVariable Long idVariante, @RequestParam int delta) {
    return service.ajustarStock(idVariante, delta);
  }

  // MOVIMIENTOS
  @GetMapping("/{idProducto}/movimientos")
  public List<MovimientoInv> getMovimientos(@PathVariable Long idProducto,
      @RequestParam(required = false) String tipo,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
    return service.getMovimientos(idProducto, tipo, desde, hasta);
  }
}

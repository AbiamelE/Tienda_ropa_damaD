package com.tienda.apartados.controller;

import com.tienda.apartados.model.Abono;
import com.tienda.apartados.model.Apartado;
import com.tienda.apartados.service.ApartadoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/apartados")
public class ApartadoController {

  private final ApartadoService service;
  public ApartadoController(ApartadoService service){ this.service = service; }

  @GetMapping
  public List<Apartado> listar(){ return service.listar(); }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Apartado crear(@RequestParam(required = false) Long idCliente,
                        @RequestParam BigDecimal total){
    return service.crear(idCliente, total);
  }

  @GetMapping("/{id}")
  public Apartado obtener(@PathVariable Long id){ return service.obtener(id); }

  @PostMapping("/{id}/abonos")
  @ResponseStatus(HttpStatus.CREATED)
  public Abono abonar(@PathVariable Long id, @RequestParam BigDecimal monto,
                      @RequestParam String metodoPago){
    return service.abonar(id, monto, metodoPago);
  }

  // Saldo
  @GetMapping("/{id}/saldo")
  public BigDecimal saldo(@PathVariable Long id){ return service.getSaldo(id); }

  // Cancelar
  @PostMapping("/{id}/cancelar")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void cancelar(@PathVariable Long id){ service.cancelar(id); }
}

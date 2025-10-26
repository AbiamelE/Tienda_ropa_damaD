package com.tienda.productos.controller;

import com.tienda.productos.model.Familia;
import com.tienda.productos.service.FamiliaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/familias")
public class FamiliaController {
  private final FamiliaService service;
  public FamiliaController(FamiliaService service){ this.service = service; }

  @GetMapping public List<Familia> listar(){ return service.listar(); }

  @PostMapping @ResponseStatus(HttpStatus.CREATED)
  public Familia crear(@RequestBody Familia f){ return service.crear(f); }

  @GetMapping("/{id}") public Familia obtener(@PathVariable Long id){ return service.obtener(id); }

  @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
  public void eliminar(@PathVariable Long id){ service.eliminar(id); }
}

package com.tienda.clientes.controller;

import com.tienda.clientes.model.Cliente;
import com.tienda.clientes.service.ClienteService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

  private final ClienteService service;

  public ClienteController(ClienteService service) {
    this.service = service;
  }

  @GetMapping
  public List<Cliente> listar() {
    return service.listar();
  }

  @GetMapping("/{id}")
  public Cliente obtener(@PathVariable Long id) {
    return service.obtener(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Cliente crear(@RequestBody Cliente c) {
    return service.crear(c);
  }

  @PutMapping("/{id}")
  public Cliente actualizar(@PathVariable Long id, @RequestBody Cliente c) {
    return service.actualizar(id, c);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void eliminar(@PathVariable Long id) {
    service.eliminar(id);
  }
}

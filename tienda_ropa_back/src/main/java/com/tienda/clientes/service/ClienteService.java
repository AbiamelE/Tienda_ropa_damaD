package com.tienda.clientes.service;

import com.tienda.clientes.dao.ClienteRepository;
import com.tienda.clientes.model.Cliente;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClienteService {

  private final ClienteRepository repo;

  public ClienteService(ClienteRepository repo) {
    this.repo = repo;
  }

  @Transactional(readOnly = true)
  public List<Cliente> listar() {
    return repo.findAll();
  }

  @Transactional
  public Cliente crear(Cliente c) {
    return repo.save(c);
  }

  @Transactional(readOnly = true)
  public Cliente obtener(Long id) {
    return repo.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado"));
  }

  @Transactional
  public Cliente actualizar(Long id, Cliente cambios) {
    Cliente db = obtener(id);
    if (cambios.getNombre() != null) db.setNombre(cambios.getNombre());
    if (cambios.getTelefono() != null) db.setTelefono(cambios.getTelefono());
    if (cambios.getEmail() != null) db.setEmail(cambios.getEmail());
    if (cambios.getEstatus() != null) db.setEstatus(cambios.getEstatus());
    if (cambios.getFechaRegistro() != null) db.setFechaRegistro(cambios.getFechaRegistro());
    return repo.save(db);
  }

  @Transactional
  public void eliminar(Long id) {
    repo.deleteById(id);
  }
}

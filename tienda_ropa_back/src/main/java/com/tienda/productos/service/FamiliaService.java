package com.tienda.productos.service;

import com.tienda.productos.dao.FamiliaRepository;
import com.tienda.productos.model.Familia;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class FamiliaService {
  private final FamiliaRepository repo;
  public FamiliaService(FamiliaRepository repo){ this.repo = repo; }

  @Transactional(readOnly = true)
  public List<Familia> listar(){ return repo.findAll(); }

  @Transactional
  public Familia crear(Familia f){ return repo.save(f); }

  @Transactional(readOnly = true)
  public Familia obtener(Long id){
    return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Familia no encontrada"));
  }

  @Transactional
  public void eliminar(Long id){ repo.deleteById(id); }
}

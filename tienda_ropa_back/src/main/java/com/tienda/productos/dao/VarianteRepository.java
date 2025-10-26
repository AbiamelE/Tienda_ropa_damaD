package com.tienda.productos.dao;

import com.tienda.productos.model.Variante;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VarianteRepository extends JpaRepository<Variante, Long> {
  List<Variante> findByProductoId(Long idProducto);
}

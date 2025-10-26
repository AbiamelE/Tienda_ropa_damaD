package com.tienda.productos.dao;

import com.tienda.productos.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
  boolean existsBySku(String sku);
}

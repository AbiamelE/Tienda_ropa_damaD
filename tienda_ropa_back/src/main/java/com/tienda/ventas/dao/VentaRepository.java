package com.tienda.ventas.dao;

import com.tienda.ventas.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface VentaRepository extends JpaRepository<Venta, Long> {

  @Query("SELECT v FROM Venta v LEFT JOIN FETCH v.detalles WHERE v.id = :id")
  Optional<Venta> findByIdWithDetalles(Long id);
}

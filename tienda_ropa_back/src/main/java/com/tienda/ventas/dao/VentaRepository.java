package com.tienda.ventas.dao;

import com.tienda.ventas.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.time.LocalDateTime;
import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {

  @Query("SELECT v FROM Venta v LEFT JOIN FETCH v.detalles WHERE v.id = :id")
  Optional<Venta> findByIdWithDetalles(Long id);

  @Query("SELECT DISTINCT v FROM Venta v LEFT JOIN FETCH v.detalles " +
         "WHERE v.fecha >= :desde AND v.fecha < :hasta ORDER BY v.fecha DESC")
  List<Venta> findByRangoFechaWithDetalles(@Param("desde") LocalDateTime desde,
                                           @Param("hasta") LocalDateTime hasta);
}

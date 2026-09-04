package com.tienda.ventas.dao;

import com.tienda.ventas.model.MovimientoInv;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface MovimientoInvRepository extends JpaRepository<MovimientoInv, Long> {

  @Query(value = "SELECT m.* FROM MOVIMIENTOINV m JOIN VARIANTE v ON m.id_variante = v.id_variante " +
         "WHERE v.id_producto = :productoId " +
         "AND (:tipo IS NULL OR :tipo = '' OR m.tipo = :tipo) " +
         "AND (:desde IS NULL OR m.fecha >= :desde) " +
         "AND (:hasta IS NULL OR m.fecha <= :hasta) " +
         "ORDER BY m.fecha DESC", nativeQuery = true)
  List<MovimientoInv> findMovimientosByProducto(@Param("productoId") Long productoId,
                                                @Param("tipo") String tipo,
                                                @Param("desde") LocalDateTime desde,
                                                @Param("hasta") LocalDateTime hasta);
}

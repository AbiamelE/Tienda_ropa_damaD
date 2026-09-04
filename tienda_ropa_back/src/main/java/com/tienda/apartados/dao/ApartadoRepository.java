package com.tienda.apartados.dao;

import com.tienda.apartados.model.Apartado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ApartadoRepository extends JpaRepository<Apartado, Long> {

  @Query("SELECT a FROM Apartado a LEFT JOIN FETCH a.abonos WHERE a.id = :id")
  Optional<Apartado> findByIdWithAbonos(Long id);

  @Query("SELECT DISTINCT a FROM Apartado a LEFT JOIN FETCH a.abonos")
  List<Apartado> findAllWithAbonos();
}

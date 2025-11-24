package com.tienda.usuarios.dao;

import com.tienda.usuarios.model.Rol;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RolRepository extends JpaRepository<Rol, Long> {

  @Query(value = "SELECT * FROM ROL", nativeQuery = true)
  List<Rol> findAllNative();

  @Query(value = "SELECT TOP 1 * FROM ROL WHERE nombre = :nombre", nativeQuery = true)
  Optional<Rol> findByNombreNative(@Param("nombre") String nombre);
}

package com.tienda.usuarios.dao;

import com.tienda.usuarios.model.Rol;
import com.tienda.usuarios.model.UsuarioRol;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UsuarioRolRepository extends JpaRepository<UsuarioRol, Long> {

  // listar relaciones por usuario 
  @Query(value = """
      SELECT ur.*
      FROM USUARIOROL ur
      WHERE ur.id_usuario = :idUsuario
      """, nativeQuery = true)
  List<UsuarioRol> findByUsuarioId(@Param("idUsuario") Long idUsuario);

  // traer roles del usuario directamente 
  @Query(value = """
      SELECT r.*
      FROM ROL r
      INNER JOIN USUARIOROL ur ON ur.id_rol = r.id_rol
      WHERE ur.id_usuario = :idUsuario
      """, nativeQuery = true)
  List<Rol> rolesDirectosPorUsuario(@Param("idUsuario") Long idUsuario);

  // validar duplicado 
  @Query(value = """
      SELECT CASE WHEN EXISTS (
        SELECT 1 FROM USUARIOROL
        WHERE id_usuario = :idUsuario AND id_rol = :idRol
      ) THEN 1 ELSE 0 END
      """, nativeQuery = true)
  int existsUsuarioRolNative(@Param("idUsuario") Long idUsuario, @Param("idRol") Long idRol);

  // borrar relación 
  @Modifying
  @Query(value = """
      DELETE FROM USUARIOROL
      WHERE id_usuario = :idUsuario AND id_rol = :idRol
      """, nativeQuery = true)
  int deleteByUsuarioIdAndRolIdNative(@Param("idUsuario") Long idUsuario, @Param("idRol") Long idRol);
}

package com.tienda.usuarios.dao;

import com.tienda.usuarios.model.Usuario;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

  @Query(value = "SELECT * FROM USUARIO", nativeQuery = true)
  List<Usuario> findAllNative();

  @Query(value = """
	      SELECT TOP 1 *
	      FROM USUARIO
	      WHERE ID_USUARIO = :idUsuario AND ACTIVO = 1
	      """, nativeQuery = true)
	  Optional<Usuario> findActivoById(@Param("idUsuario") Long idUsuario);

  @Query(value = "SELECT TOP 1 * FROM USUARIO WHERE email = :email", nativeQuery = true)
  Optional<Usuario> findByEmailNative(@Param("email") String email);

  @Query(value = "SELECT CASE WHEN EXISTS (SELECT 1 FROM USUARIO WHERE email = :email) THEN 1 ELSE 0 END",
         nativeQuery = true)
  int existsByEmailNative(@Param("email") String email);

  @Modifying
  @Query(value = """
      UPDATE USUARIO
      SET nombre = :nombre,
          email  = :email,
          activo = :activo
      WHERE id_usuario = :id
      """, nativeQuery = true)
  int updateUsuarioNative(@Param("id") Long id,
                          @Param("nombre") String nombre,
                          @Param("email") String email,
                          @Param("activo") Boolean activo);

  @Modifying
  @Query(value = "UPDATE USUARIO SET HASH_PWD = :password", nativeQuery = true)
  int updateAllPasswordsNative(@Param("password") String password);

  @Modifying
  @Query(value = "UPDATE USUARIO SET HASH_PWD = :password WHERE id_usuario = :id", nativeQuery = true)
  int updatePasswordNative(@Param("id") Long id, @Param("password") String password);

  @Modifying
  @Query(value = "DELETE FROM USUARIO WHERE id_usuario = :id", nativeQuery = true)
  int deleteByIdNative(@Param("id") Long id);
}

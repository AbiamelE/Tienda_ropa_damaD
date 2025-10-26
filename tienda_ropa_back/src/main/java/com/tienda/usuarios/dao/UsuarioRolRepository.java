package com.tienda.usuarios.dao;

import com.tienda.usuarios.model.UsuarioRol;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UsuarioRolRepository extends JpaRepository<UsuarioRol, Long> {
  List<UsuarioRol> findByUsuarioId(Long idUsuario);
  void deleteByUsuarioIdAndRolId(Long idUsuario, Long idRol);
}

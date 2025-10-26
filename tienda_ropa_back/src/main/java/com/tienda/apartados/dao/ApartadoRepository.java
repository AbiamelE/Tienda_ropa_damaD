package com.tienda.apartados.dao;

import com.tienda.apartados.model.Apartado;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApartadoRepository extends JpaRepository<Apartado, Long> {}

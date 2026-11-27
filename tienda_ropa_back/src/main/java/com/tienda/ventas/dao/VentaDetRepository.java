package com.tienda.ventas.dao;

import com.tienda.ventas.model.VentaDet;
import com.tienda.ventas.model.VentaDetId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VentaDetRepository extends JpaRepository<VentaDet, VentaDetId> {}

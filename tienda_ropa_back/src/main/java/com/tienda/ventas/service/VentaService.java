package com.tienda.ventas.service;

import com.tienda.clientes.dao.ClienteRepository;
import com.tienda.clientes.model.Cliente;
import com.tienda.productos.dao.InventarioRepository;
import com.tienda.productos.dao.VarianteRepository;
import com.tienda.productos.model.Inventario;
import com.tienda.productos.model.Variante;
import com.tienda.ventas.dao.MovimientoInvRepository;
import com.tienda.ventas.dao.VentaDetRepository;
import com.tienda.ventas.dao.VentaRepository;
import com.tienda.ventas.model.MovimientoInv;
import com.tienda.ventas.model.Venta;
import com.tienda.ventas.model.VentaDet;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class VentaService {

  private final VentaRepository ventaRepo;
  private final VentaDetRepository ventaDetRepo;
  private final MovimientoInvRepository movRepo;
  private final VarianteRepository varianteRepo;
  private final InventarioRepository inventarioRepo;
  private final ClienteRepository clienteRepo;

  public VentaService(VentaRepository ventaRepo, VentaDetRepository ventaDetRepo,
                      MovimientoInvRepository movRepo, VarianteRepository varianteRepo,
                      InventarioRepository inventarioRepo, ClienteRepository clienteRepo) {
    this.ventaRepo = ventaRepo;
    this.ventaDetRepo = ventaDetRepo;
    this.movRepo = movRepo;
    this.varianteRepo = varianteRepo;
    this.inventarioRepo = inventarioRepo;
    this.clienteRepo = clienteRepo;
  }

  @Transactional
  public Long registrarVenta(Venta venta) {
    // Fecha y total
    venta.setFecha(LocalDateTime.now());
    venta.setTotal(BigDecimal.ZERO);

    if (venta.getCliente() != null && venta.getCliente().getId() != null) {
      Cliente c = clienteRepo.findById(venta.getCliente().getId())
          .orElseThrow(() -> new IllegalArgumentException("Cliente inexistente"));
      venta.setCliente(c);
    } else {
      venta.setCliente(null);
    }

    venta = ventaRepo.save(venta);

    BigDecimal total = BigDecimal.ZERO;

    if (venta.getDetalles() == null || venta.getDetalles().isEmpty()) {
      throw new IllegalArgumentException("La venta debe tener al menos un detalle");
    }

    for (VentaDet det : venta.getDetalles()) {
      if (det.getVariante() == null || det.getVariante().getId() == null) {
        throw new IllegalArgumentException("Cada detalle debe indicar la variante (id_variante)");
      }
      Variante var = varianteRepo.findById(det.getVariante().getId())
          .orElseThrow(() -> new IllegalArgumentException("Variante inexistente: " + det.getVariante().getId()));

      // Descontar inventario
      Inventario inv = inventarioRepo.findById(var.getId())
          .orElseThrow(() -> new IllegalStateException("No existe inventario para la variante " + var.getId()));

      int exist = inv.getExistencias() == null ? 0 : inv.getExistencias();
      if (det.getCantidad() == null || det.getCantidad() <= 0) {
        throw new IllegalArgumentException("Cantidad inválida en detalle");
      }
      if (exist < det.getCantidad()) {
        throw new IllegalStateException("Existencia insuficiente para variante " + var.getId());
      }
      inv.setExistencias(exist - det.getCantidad());
      inventarioRepo.save(inv);

      // Completar y guardar detalle
      det.setVenta(venta);
      det.setVariante(var);
      if (det.getPrecio() == null) {
        throw new IllegalArgumentException("El precio en detalle es obligatorio");
      }
      ventaDetRepo.save(det);

      // Acumular total
      total = total.add(det.getPrecio().multiply(BigDecimal.valueOf(det.getCantidad())));

      // Bitácora de movimiento
      MovimientoInv mov = new MovimientoInv();
      mov.setTipo("VENTA");
      mov.setVariante(var);
      mov.setCantidad(det.getCantidad());
      mov.setFecha(LocalDateTime.now());
      movRepo.save(mov);
    }

    venta.setTotal(total);
    ventaRepo.save(venta);
    return venta.getId();
  }

  @Transactional(readOnly = true)
  public Venta obtenerVenta(Long id) {
    return ventaRepo.findByIdWithDetalles(id)
        .orElseThrow(() -> new IllegalArgumentException("Venta no encontrada"));
  }
}

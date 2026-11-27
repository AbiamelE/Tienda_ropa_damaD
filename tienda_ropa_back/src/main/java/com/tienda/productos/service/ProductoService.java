package com.tienda.productos.service;

import com.tienda.productos.dao.*;
import com.tienda.productos.model.*;
import com.tienda.ventas.dao.MovimientoInvRepository;
import com.tienda.ventas.model.MovimientoInv;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class ProductoService {

  private final ProductoRepository productoRepo;
  private final VarianteRepository varianteRepo;
  private final InventarioRepository inventarioRepo;
  private final FamiliaRepository familiaRepo;
  private final MovimientoInvRepository movRepo;

  public ProductoService(ProductoRepository productoRepo, VarianteRepository varianteRepo,
                         InventarioRepository inventarioRepo, FamiliaRepository familiaRepo,
                         MovimientoInvRepository movRepo) {
    this.productoRepo = productoRepo;
    this.varianteRepo = varianteRepo;
    this.inventarioRepo = inventarioRepo;
    this.familiaRepo = familiaRepo;
    this.movRepo = movRepo;
  }

  @Transactional(readOnly = true)
  public List<Producto> listarProductos() { return productoRepo.findAll(); }

  @Transactional
  public Producto crearProducto(Producto p) {
    if (p.getSku() == null || p.getSku().isBlank()) throw new IllegalArgumentException("SKU obligatorio");
    if (p.getPrecio() == null || p.getPrecio().compareTo(BigDecimal.ZERO) <= 0)
      throw new IllegalArgumentException("El precio debe ser mayor que cero");
    if (productoRepo.existsBySku(p.getSku())) throw new IllegalArgumentException("SKU ya existe");
    if (p.getFamilia() != null && p.getFamilia().getId() != null) {
      Familia fam = familiaRepo.findById(p.getFamilia().getId())
          .orElseThrow(() -> new IllegalArgumentException("Familia inexistente"));
      p.setFamilia(fam);
    }
    if (p.getActivo() == null) p.setActivo(Boolean.TRUE);
    return productoRepo.save(p);
  }


  @Transactional
  public Variante crearVariante(Long idProducto, Variante v, Integer stockInicial) {
    Producto prod = productoRepo.findById(idProducto)
        .orElseThrow(() -> new IllegalArgumentException("Producto inexistente"));
    v.setProducto(prod);
    Variante creada = varianteRepo.save(v);

    Inventario inv = new Inventario();
    inv.setVariante(creada);
    inv.setExistencias(stockInicial == null ? 0 : stockInicial);
    inv.setMin(0);
    inv.setMax_(0);
    inventarioRepo.save(inv);

    return creada;
  }

  @Transactional(readOnly = true)
  public List<Variante> listarVariantes(Long idProducto) {
    return varianteRepo.findByProductoId(idProducto);
  }

  @Transactional
  public Inventario ajustarStock(Long idVariante, int delta) {
    Inventario inv = inventarioRepo.findById(idVariante)
        .orElseThrow(() -> new IllegalArgumentException("Inventario inexistente"));
    int actual = inv.getExistencias() == null ? 0 : inv.getExistencias();
    inv.setExistencias(actual + delta);
    return inventarioRepo.save(inv);
  }

  @Transactional(readOnly = true)
  public List<MovimientoInv> getMovimientos(Long idProducto, String tipo, LocalDate desde, LocalDate hasta) {
    LocalDateTime dtDesde = desde != null ? desde.atStartOfDay() : null;
    LocalDateTime dtHasta = hasta != null ? hasta.atTime(LocalTime.MAX) : null;
    return movRepo.findMovimientosByProducto(idProducto, tipo, dtDesde, dtHasta);
  }
}

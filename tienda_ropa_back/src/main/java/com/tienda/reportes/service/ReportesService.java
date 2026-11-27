package com.tienda.reportes.service;

import com.tienda.reportes.model.ClienteFrecuente;
import com.tienda.reportes.model.ProductoVendido;
import com.tienda.reportes.model.ResumenFinanciero;
import com.tienda.reportes.model.VentaPeriodo;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class ReportesService {

  private final EntityManager em;

  public ReportesService(EntityManager em) { this.em = em; }

  @Transactional(readOnly = true)
  public List<VentaPeriodo> ventasPorPeriodo(LocalDate inicio, LocalDate fin, String periodo) {
    String sql = switch (periodo.toUpperCase()) {
      case "DIARIO" -> "SELECT CONVERT(varchar, fecha, 23) label, SUM(venta) cantidad, " +
        "COALESCE(SUM(ventas), 0) total, COALESCE(SUM(abonos), 0) abonos, COALESCE(SUM(monto), 0) ingresos " +
        "FROM (SELECT fecha, total monto, 1 venta, total ventas, 0 abonos FROM VENTA WHERE CAST(fecha AS DATE) BETWEEN :inicio AND :fin " +
        "UNION ALL SELECT fecha, monto, 0, 0, monto FROM ABONO WHERE CAST(fecha AS DATE) BETWEEN :inicio AND :fin) x " +
        "GROUP BY CONVERT(varchar, fecha, 23) ORDER BY label";
      case "SEMANAL" -> "SELECT CONCAT('Sem ', DATEPART(WEEK, fecha), '/', DATEPART(YEAR, fecha)) label, SUM(venta), " +
        "COALESCE(SUM(ventas), 0), COALESCE(SUM(abonos), 0), COALESCE(SUM(monto), 0) " +
        "FROM (SELECT fecha, total monto, 1 venta, total ventas, 0 abonos FROM VENTA WHERE CAST(fecha AS DATE) BETWEEN :inicio AND :fin " +
        "UNION ALL SELECT fecha, monto, 0, 0, monto FROM ABONO WHERE CAST(fecha AS DATE) BETWEEN :inicio AND :fin) x " +
        "GROUP BY DATEPART(YEAR, fecha), DATEPART(WEEK, fecha) ORDER BY DATEPART(YEAR, fecha), DATEPART(WEEK, fecha)";
      default -> "SELECT CONVERT(varchar(7), fecha, 23) label, SUM(venta), COALESCE(SUM(ventas), 0), " +
        "COALESCE(SUM(abonos), 0), COALESCE(SUM(monto), 0) " +
        "FROM (SELECT fecha, total monto, 1 venta, total ventas, 0 abonos FROM VENTA WHERE CAST(fecha AS DATE) BETWEEN :inicio AND :fin " +
        "UNION ALL SELECT fecha, monto, 0, 0, monto FROM ABONO WHERE CAST(fecha AS DATE) BETWEEN :inicio AND :fin) x " +
        "GROUP BY CONVERT(varchar(7), fecha, 23) ORDER BY label";
    };

    Query q = em.createNativeQuery(sql);
    q.setParameter("inicio", inicio);
    q.setParameter("fin", fin);

    @SuppressWarnings("unchecked")
    List<Object[]> rows = q.getResultList();
    return rows.stream()
      .map(r -> new VentaPeriodo((String) r[0], ((Number) r[1]).longValue(), (BigDecimal) r[2],
          (BigDecimal) r[3], (BigDecimal) r[4]))
      .toList();
  }

  @Transactional(readOnly = true)
  public List<ProductoVendido> productosMasVendidos(int limite) {
    String sql =
      "SELECT p.descripcion, va.talla, va.color, va.id_variante, " +
      "COALESCE(SUM(vd.cantidad), 0) as cantidad, COALESCE(SUM(vd.cantidad * vd.precio), 0) as total " +
      "FROM VENTADET vd JOIN VARIANTE va ON vd.id_variante = va.id_variante " +
      "JOIN PRODUCTO p ON va.id_producto = p.id_producto " +
      "GROUP BY p.descripcion, va.talla, va.color, va.id_variante " +
      "ORDER BY SUM(vd.cantidad) DESC";

    Query q = em.createNativeQuery(sql);
    q.setMaxResults(Math.max(1, limite));

    @SuppressWarnings("unchecked")
    List<Object[]> rows = q.getResultList();
    return rows.stream()
      .map(r -> new ProductoVendido(
        ((Number) r[3]).longValue(), (String) r[0], (String) r[1], (String) r[2],
        ((Number) r[4]).longValue(), (BigDecimal) r[5]))
      .toList();
  }

  @Transactional(readOnly = true)
  public List<ClienteFrecuente> clientesFrecuentes(int limite) {
    String sql =
      "SELECT c.id_cliente, c.nombre, COUNT(v.id_venta) as ventas, COALESCE(SUM(v.total), 0) as total " +
      "FROM VENTA v JOIN CLIENTE c ON v.id_cliente = c.id_cliente " +
      "GROUP BY c.id_cliente, c.nombre " +
      "ORDER BY COUNT(v.id_venta) DESC";

    Query q = em.createNativeQuery(sql);
    q.setMaxResults(Math.max(1, limite));

    @SuppressWarnings("unchecked")
    List<Object[]> rows = q.getResultList();
    return rows.stream()
      .map(r -> new ClienteFrecuente(
        ((Number) r[0]).longValue(), (String) r[1],
        ((Number) r[2]).longValue(), (BigDecimal) r[3]))
      .toList();
  }

  @Transactional(readOnly = true)
  public ResumenFinanciero resumenFinanciero(LocalDate inicio, LocalDate fin) {
    String sql =
      "SELECT " +
      "(SELECT COALESCE(SUM(total), 0) FROM VENTA WHERE CAST(fecha AS DATE) >= :inicio AND CAST(fecha AS DATE) <= :fin) as totalVentas, " +
      "(SELECT COALESCE(SUM(monto), 0) FROM ABONO WHERE CAST(fecha AS DATE) >= :inicio AND CAST(fecha AS DATE) <= :fin) as totalAbonos, " +
       "(SELECT COALESCE(SUM(a.total - COALESCE(ab.totalAbonos, 0)), 0) " +
       "FROM APARTADO a " +
       "LEFT JOIN (SELECT id_apartado, SUM(monto) as totalAbonos FROM ABONO GROUP BY id_apartado) ab " +
       "ON ab.id_apartado = a.id_apartado " +
       "WHERE a.estatus = 'ACTIVO') as saldoPendiente";

    Query q = em.createNativeQuery(sql);
    q.setParameter("inicio", inicio);
    q.setParameter("fin", fin);

    Object[] row = (Object[]) q.getSingleResult();
    return new ResumenFinanciero(
      (BigDecimal) row[0], (BigDecimal) row[1], (BigDecimal) row[2]);
  }
}

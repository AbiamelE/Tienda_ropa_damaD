package com.tienda.notificaciones;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class NotificacionService {

  private static final Logger log = LoggerFactory.getLogger(NotificacionService.class);
  private final EntityManager em;

  public NotificacionService(EntityManager em) { this.em = em; }

  @Transactional(readOnly = true)
  public List<NotificacionDto> getNotificaciones() {
    List<NotificacionDto> list = new ArrayList<>();
    list.addAll(stockBajo());
    list.addAll(apartadosProximosVencer());
    return list;
  }

  @Transactional(readOnly = true)
  public int contar() {
    return getNotificaciones().size();
  }

  @SuppressWarnings("unchecked")
  private List<NotificacionDto> stockBajo() {
    String sql =
      "SELECT i.id_variante, i.existencias, i.min, p.descripcion, v.talla, v.color " +
      "FROM INVENTARIO i JOIN VARIANTE v ON i.id_variante = v.id_variante " +
      "JOIN PRODUCTO p ON v.id_producto = p.id_producto " +
      "WHERE i.existencias < i.min";

    List<Object[]> rows = em.createNativeQuery(sql).getResultList();
    List<NotificacionDto> result = new ArrayList<>();

    for (Object[] r : rows) {
      Long varId = ((Number) r[0]).longValue();
      int exist = ((Number) r[1]).intValue();
      int min = ((Number) r[2]).intValue();
      String prod = (String) r[3];
      String talla = (String) r[4];
      String color = (String) r[5];
      String detalle = talla != null || color != null
        ? " (" + (talla != null ? talla : "") + (talla != null && color != null ? " / " : "") + (color != null ? color : "") + ")"
        : "";
      result.add(new NotificacionDto(
        "STOCK_BAJO",
        "Stock bajo: " + prod + detalle + " (" + exist + "/" + min + ")",
        "danger",
        "/productos",
        varId
      ));
    }
    return result;
  }

  @SuppressWarnings("unchecked")
  private List<NotificacionDto> apartadosProximosVencer() {
    String sql =
      "SELECT a.id_apartado, a.fecha_limite, COALESCE(c.nombre, 'Mostrador') " +
      "FROM APARTADO a LEFT JOIN CLIENTE c ON a.id_cliente = c.id_cliente " +
      "WHERE a.estatus = 'ACTIVO' AND a.fecha_limite BETWEEN CAST(GETDATE() AS DATE) AND DATEADD(DAY, 5, CAST(GETDATE() AS DATE))";

    List<Object[]> rows = em.createNativeQuery(sql).getResultList();
    List<NotificacionDto> result = new ArrayList<>();

    for (Object[] r : rows) {
      Long apId = ((Number) r[0]).longValue();
      LocalDate limite = ((java.sql.Date) r[1]).toLocalDate();
      String cliente = (String) r[2];
      long dias = LocalDate.now().until(limite).getDays();
      result.add(new NotificacionDto(
        "APARTADO_VENCE",
        "Apartado #" + apId + " de " + cliente + " vence en " + dias + " día(s) (" + limite + ")",
        "warning",
        "/apartados",
        apId
      ));
    }
    return result;
  }

  @Scheduled(cron = "0 0 6 * * *")
  public void verificarDiario() {
    List<NotificacionDto> notifs = getNotificaciones();
    if (!notifs.isEmpty()) {
      log.info("[Notificaciones] {} alerta(s) activa(s): {} de stock bajo, {} de apartados por vencer",
        notifs.size(),
        notifs.stream().filter(n -> "STOCK_BAJO".equals(n.getTipo())).count(),
        notifs.stream().filter(n -> "APARTADO_VENCE".equals(n.getTipo())).count());
    }
  }
}

package com.tienda.reportes.model;

import java.math.BigDecimal;

public class ClienteFrecuente {
  private Long clienteId;
  private String nombre;
  private Long ventas;
  private BigDecimal total;

  public ClienteFrecuente() {}

  public ClienteFrecuente(Long clienteId, String nombre, Long ventas, BigDecimal total) {
    this.clienteId = clienteId;
    this.nombre = nombre;
    this.ventas = ventas;
    this.total = total;
  }

  public Long getClienteId() { return clienteId; }
  public String getNombre() { return nombre; }
  public Long getVentas() { return ventas; }
  public BigDecimal getTotal() { return total; }
}

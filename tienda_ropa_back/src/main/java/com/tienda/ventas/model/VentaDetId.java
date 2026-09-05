package com.tienda.ventas.model;

import java.io.Serializable;
import java.util.Objects;

public class VentaDetId implements Serializable {
  private Venta venta;
  private Integer renglon;

  public VentaDetId() { }

  public VentaDetId(Venta venta, Integer renglon) {
    this.venta = venta;
    this.renglon = renglon;
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof VentaDetId other)) return false;
    return Objects.equals(venta, other.venta) && Objects.equals(renglon, other.renglon);
  }

  @Override
  public int hashCode() {
    return Objects.hash(venta, renglon);
  }
}

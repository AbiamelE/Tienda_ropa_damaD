package com.tienda.apartados.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "ABONO")
public class Abono {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_abono")
  private Long id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_apartado")
  @JsonIgnore
  private Apartado apartado;

  @Column(name = "monto", precision = 12, scale = 2, nullable = false)
  private BigDecimal monto;

  @Column(name = "fecha")
  private LocalDateTime fecha;

  @Column(name = "METODO_PAGO", nullable = false, length = 30)
  private String metodoPago;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Apartado getApartado() { return apartado; }
  public void setApartado(Apartado apartado) { this.apartado = apartado; }
  public BigDecimal getMonto() { return monto; }
  public void setMonto(BigDecimal monto) { this.monto = monto; }
  public LocalDateTime getFecha() { return fecha; }
  public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
  public String getMetodoPago() { return metodoPago; }
  public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }
}

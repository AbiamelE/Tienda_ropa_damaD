package com.tienda.ventas.model;

import com.tienda.productos.model.Variante;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "MOVIMIENTOINV")
public class MovimientoInv {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_mov")
  private Long id;

  @Column(name = "tipo", length = 20, nullable = false) 
  private String tipo;

  @ManyToOne(optional = false)
  @JoinColumn(name = "id_variante")
  private Variante variante;

  @Column(name = "cantidad", nullable = false)
  private Integer cantidad;

  @Column(name = "fecha", nullable = false)
  private LocalDateTime fecha;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getTipo() { return tipo; }
  public void setTipo(String tipo) { this.tipo = tipo; }
  public Variante getVariante() { return variante; }
  public void setVariante(Variante variante) { this.variante = variante; }
  public Integer getCantidad() { return cantidad; }
  public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
  public LocalDateTime getFecha() { return fecha; }
  public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
}

package com.tienda.productos.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "INVENTARIO")
public class Inventario {

  @Id
  @Column(name = "id_variante")
  private Long idVariante;

  @OneToOne
  @MapsId
  @JoinColumn(name = "id_variante")
  @JsonIgnore
  private Variante variante;

  @Column(name = "existencias")
  private Integer existencias;

  @Column(name = "min")
  private Integer min;

  @Column(name = "max")
  private Integer max_;

  // Getters/Setters
  public Long getIdVariante() { return idVariante; }
  public void setIdVariante(Long idVariante) { this.idVariante = idVariante; }
  public Variante getVariante() { return variante; }
  public void setVariante(Variante variante) { this.variante = variante; }
  public Integer getExistencias() { return existencias; }
  public void setExistencias(Integer existencias) { this.existencias = existencias; }
  public Integer getMin() { return min; }
  public void setMin(Integer min) { this.min = min; }
  public Integer getMax_() { return max_; }
  public void setMax_(Integer max_) { this.max_ = max_; }
}

package com.tienda.ventas.model;

import com.tienda.clientes.model.Cliente;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "VENTA")
public class Venta {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_venta")
  private Long id;

  @Column(name = "fecha")
  private LocalDateTime fecha;

  @ManyToOne
  @JoinColumn(name = "id_cliente")
  private Cliente cliente; 

  @Column(name = "total", precision = 12, scale = 2)
  private BigDecimal total;

  @OneToMany(mappedBy = "venta", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<VentaDet> detalles;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public LocalDateTime getFecha() { return fecha; }
  public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
  public Cliente getCliente() { return cliente; }
  public void setCliente(Cliente cliente) { this.cliente = cliente; }
  public BigDecimal getTotal() { return total; }
  public void setTotal(BigDecimal total) { this.total = total; }
  public List<VentaDet> getDetalles() { return detalles; }
  public void setDetalles(List<VentaDet> detalles) { this.detalles = detalles; }
}

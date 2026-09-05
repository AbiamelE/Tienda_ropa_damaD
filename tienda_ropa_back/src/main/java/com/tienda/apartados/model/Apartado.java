package com.tienda.apartados.model;

import com.tienda.clientes.model.Cliente;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "APARTADO")
public class Apartado {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "id_apartado")
  private Long id;

  @ManyToOne
  @JoinColumn(name = "id_cliente")
  private Cliente cliente;

  @Column(name = "fecha")
  private LocalDateTime fecha;

  @Column(name = "total", precision = 12, scale = 2)
  private BigDecimal total;

  @Column(name = "estatus", length = 20)
  private String estatus;

  @Column(name = "FECHA_LIMITE")
  private LocalDate fechaLimite;

  @OneToMany(mappedBy = "apartado", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Abono> abonos;

  // Getters/Setters
  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Cliente getCliente() { return cliente; }
  public void setCliente(Cliente cliente) { this.cliente = cliente; }
  public LocalDateTime getFecha() { return fecha; }
  public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
  public BigDecimal getTotal() { return total; }
  public void setTotal(BigDecimal total) { this.total = total; }
  public String getEstatus() { return estatus; }
  public void setEstatus(String estatus) { this.estatus = estatus; }
  public LocalDate getFechaLimite() { return fechaLimite; }
  public void setFechaLimite(LocalDate fechaLimite) { this.fechaLimite = fechaLimite; }
  public List<Abono> getAbonos() { return abonos; }
  public void setAbonos(List<Abono> abonos) { this.abonos = abonos; }
}

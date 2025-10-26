package com.tienda.apartados.service;

import com.tienda.apartados.dao.AbonoRepository;
import com.tienda.apartados.dao.ApartadoRepository;
import com.tienda.apartados.model.Abono;
import com.tienda.apartados.model.Apartado;
import com.tienda.clientes.dao.ClienteRepository;
import com.tienda.clientes.model.Cliente;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApartadoService {

  private final ApartadoRepository apartadoRepo;
  private final AbonoRepository abonoRepo;
  private final ClienteRepository clienteRepo;

  public ApartadoService(ApartadoRepository apartadoRepo, AbonoRepository abonoRepo, ClienteRepository clienteRepo) {
    this.apartadoRepo = apartadoRepo;
    this.abonoRepo = abonoRepo;
    this.clienteRepo = clienteRepo;
  }

  @Transactional(readOnly = true)
  public List<Apartado> listar() { return apartadoRepo.findAll(); }

  @Transactional
  public Apartado crear(Long idCliente, BigDecimal total) {
    if (total == null || total.compareTo(BigDecimal.ZERO) <= 0)
      throw new IllegalArgumentException("Total inválido");

    Apartado a = new Apartado();
    a.setFecha(LocalDateTime.now());
    a.setTotal(total);
    a.setEstatus("ACTIVO");

    if (idCliente != null) {
      Cliente c = clienteRepo.findById(idCliente)
          .orElseThrow(() -> new IllegalArgumentException("Cliente inexistente"));
      a.setCliente(c);
    }
    return apartadoRepo.save(a);
  }

  @Transactional
  public Abono abonar(Long idApartado, BigDecimal monto) {
    if (monto == null || monto.compareTo(BigDecimal.ZERO) <= 0)
      throw new IllegalArgumentException("Monto de abono inválido");

    Apartado a = obtener(idApartado);
    if (!"ACTIVO".equalsIgnoreCase(a.getEstatus()))
      throw new IllegalStateException("El apartado no está activo");

    BigDecimal saldo = getSaldo(a.getId());
    if (monto.compareTo(saldo) > 0)
      throw new IllegalArgumentException("El abono excede el saldo (" + saldo + ")");

    Abono ab = new Abono();
    ab.setApartado(a);
    ab.setMonto(monto);
    ab.setFecha(LocalDateTime.now());
    abonoRepo.save(ab);

    if (getSaldo(a.getId()).compareTo(BigDecimal.ZERO) == 0) {
      a.setEstatus("PAGADO");
      apartadoRepo.save(a);
    }
    return ab;
  }

  @Transactional(readOnly = true)
  public Apartado obtener(Long id) {
    return apartadoRepo.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Apartado no encontrado"));
  }

  @Transactional(readOnly = true)
  public BigDecimal getSaldo(Long idApartado) {
    Apartado a = obtener(idApartado);
    BigDecimal total = a.getTotal() == null ? BigDecimal.ZERO : a.getTotal();
    BigDecimal pagado = apartadoRepo.findById(idApartado)
        .map(ap -> ap.getAbonos() == null ? BigDecimal.ZERO :
            ap.getAbonos().stream()
              .map(x -> x.getMonto() == null ? BigDecimal.ZERO : x.getMonto())
              .reduce(BigDecimal.ZERO, BigDecimal::add))
        .orElse(BigDecimal.ZERO);
    return total.subtract(pagado);
  }

  @Transactional
  public void cancelar(Long idApartado) {
    Apartado a = obtener(idApartado);
    if ("PAGADO".equalsIgnoreCase(a.getEstatus()))
      throw new IllegalStateException("Un apartado pagado no puede cancelarse");
    a.setEstatus("CANCELADO");
    apartadoRepo.save(a);
  }
}

package com.tienda.notificaciones;

public class NotificacionDto {
  private String tipo;
  private String mensaje;
  private String severidad;
  private String accion;
  private Long referenciaId;

  public NotificacionDto() {}

  public NotificacionDto(String tipo, String mensaje, String severidad, String accion, Long referenciaId) {
    this.tipo = tipo;
    this.mensaje = mensaje;
    this.severidad = severidad;
    this.accion = accion;
    this.referenciaId = referenciaId;
  }

  public String getTipo() { return tipo; }
  public String getMensaje() { return mensaje; }
  public String getSeveridad() { return severidad; }
  public String getAccion() { return accion; }
  public Long getReferenciaId() { return referenciaId; }
}

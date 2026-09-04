package com.tienda.utilidades;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.TransactionSystemException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

  // 400 – validación @Valid / @Validated
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex, HttpHeaders headers,
      HttpStatus status, org.springframework.web.context.request.WebRequest request) {

    String details = ex.getBindingResult().getFieldErrors()
        .stream()
        .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
        .collect(Collectors.joining(", "));

    ApiError body = new ApiError(HttpStatus.BAD_REQUEST.value(),
        details.isBlank() ? "Solicitud inválida" : details,
        request.getDescription(false).replace("uri=", ""));
    return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
  }

  // 400 – negocio: IllegalArgument
  @ExceptionHandler(IllegalArgumentException.class)
  public ResponseEntity<ApiError> handleIllegalArgument(IllegalArgumentException ex, HttpServletRequest req) {
    ApiError body = new ApiError(HttpStatus.BAD_REQUEST.value(), ex.getMessage(), req.getRequestURI());
    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
  }

  // 409 – restricciones únicas / FK, etc.
  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<ApiError> handleDataIntegrity(DataIntegrityViolationException ex, HttpServletRequest req) {
    ApiError body = new ApiError(HttpStatus.CONFLICT.value(), "Violación de integridad de datos", req.getRequestURI());
    return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
  }

  // 400 – IllegalState (reglas de negocio: stock insuficiente, apartado no activo, etc.)
  @ExceptionHandler(IllegalStateException.class)
  public ResponseEntity<ApiError> handleIllegalState(IllegalStateException ex, HttpServletRequest req) {
    ApiError body = new ApiError(HttpStatus.BAD_REQUEST.value(), ex.getMessage(), req.getRequestURI());
    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
  }

  // 400 – fallas de transacción por validaciones JPA
  @ExceptionHandler(TransactionSystemException.class)
  public ResponseEntity<ApiError> handleTx(TransactionSystemException ex, HttpServletRequest req) {
    ApiError body = new ApiError(HttpStatus.BAD_REQUEST.value(), "Error de validación de entidad", req.getRequestURI());
    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
  }

  // 405 – método no soportado
  protected ResponseEntity<Object> handleHttpRequestMethodNotSupported(
      HttpRequestMethodNotSupportedException ex, HttpHeaders headers, HttpStatus status,
      org.springframework.web.context.request.WebRequest request) {
    ApiError body = new ApiError(HttpStatus.METHOD_NOT_ALLOWED.value(),
        "Método no permitido", request.getDescription(false).replace("uri=", ""));
    return new ResponseEntity<>(body, HttpStatus.METHOD_NOT_ALLOWED);
  }

  // 500 – fallback
  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiError> handleGeneric(Exception ex, HttpServletRequest req) {
    ApiError body = new ApiError(HttpStatus.INTERNAL_SERVER_ERROR.value(),
        "Error interno del servidor", req.getRequestURI());
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
  }
}

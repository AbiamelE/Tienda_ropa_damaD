package com.tienda.utilidades;

import java.time.OffsetDateTime;

public class ApiError {
	  private int status;
	  private String error;
	  private String path;
	  private OffsetDateTime timestamp;

	  public ApiError() { }

	  public ApiError(int status, String error, String path) {
	    this.status = status;
	    this.error = error;
	    this.path = path;
	    this.timestamp = OffsetDateTime.now();
	  }

	  public int getStatus() { return status; }
	  public void setStatus(int status) { this.status = status; }
	  public String getError() { return error; }
	  public void setError(String error) { this.error = error; }
	  public String getPath() { return path; }
	  public void setPath(String path) { this.path = path; }
	  public OffsetDateTime getTimestamp() { return timestamp; }
	  public void setTimestamp(OffsetDateTime timestamp) { this.timestamp = timestamp; }
	}

package com.tienda;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TiendaRopaBackApplication {

	public static void main(String[] args) {
		SpringApplication.run(TiendaRopaBackApplication.class, args);
	}

}

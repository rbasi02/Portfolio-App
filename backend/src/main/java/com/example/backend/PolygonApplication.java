package com.example.backend;

import com.example.backend.config.SecurityConfiguration;
import com.example.backend.model.Portfolio;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.ArrayList;
import java.util.List;

@SpringBootApplication
public class PolygonApplication {
    public static List<Portfolio> portfolios = new ArrayList<>();

    public static void main(String[] args) {
        SpringApplication.run(PolygonApplication.class, args);

    }
}

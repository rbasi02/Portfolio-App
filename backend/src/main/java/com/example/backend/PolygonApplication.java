package com.example.backend;

import com.example.backend.model.Portfolio;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.ArrayList;
import java.util.List;

@SpringBootApplication
public class PolygonApplication {
    public static List<Portfolio> portfolios = new ArrayList<>();

    public static void main(String[] args) {
        SpringApplication.run(PolygonApplication.class, args);
    }

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/logout").allowedOrigins("http://localhost:3000");
            }
        };
    }
}

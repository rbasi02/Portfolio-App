package com.example.backend.dto;

import java.util.Map;

public class PortfolioDto {
    private Long id;
    private String name;
    private Map<String, Double> stockMap;


    public PortfolioDto(Long id, String name, Map<String, Double> stockMap) {
        this.id = id;
        this.name = name;
        this.stockMap = stockMap;
    }


    // Getters and setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Map<String, Double> getStockMap() {
        return stockMap;
    }

    public void setStockMap(Map<String, Double> stockMap) {
        this.stockMap = stockMap;
    }

    public void setId(Long id) {
        this.id = id;
    }

}

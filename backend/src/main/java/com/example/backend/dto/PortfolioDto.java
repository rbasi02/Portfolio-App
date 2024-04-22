package com.example.backend.dto;

import java.util.Map;

public class PortfolioDto {
    private Long id;
    private String name;
    private Map<String, Double> stockMap;

    private double currentValue;



    private double initialValue;


    public PortfolioDto(Long id, String name, Map<String, Double> stockMap) {
        this.id = id;
        this.name = name;
        this.stockMap = stockMap;
    }

//    public PortfolioDto(Long id, String name, Map<String, Double> stockMap, double currentValue) {
//        this.id = id;
//        this.name = name;
//        this.stockMap = stockMap;
//        this.currentValue = currentValue;
//    }

    public PortfolioDto(Long id, String name, Map<String, Double> stockMap,double currentValue, double initialValue) {
        this.id = id;
        this.name = name;
        this.stockMap = stockMap;
        this.currentValue = currentValue;
        this.initialValue = initialValue;
    }

    public PortfolioDto() {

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

    public double getCurrentValue() {
        return currentValue;
    }

    public void setCurrentValue(double currentValue) {
        this.currentValue = currentValue;
    }

    public double getInitialValue() {
        return initialValue;
    }

    public void setInitialValue(double initialValue) {
        this.initialValue = initialValue;
    }
}

package com.example.backend.model;



import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@RequiredArgsConstructor
@Entity
@Table(name = "user_portfolio")
public class Portfolio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NonNull
    private String name;



    private double value;
    public void setUser(User user) {
        this.user = user;
    }

    @ManyToOne(cascade = CascadeType.PERSIST)
    private User user;

    @ElementCollection
    @CollectionTable(name = "portfolio_stocks", joinColumns = @JoinColumn(name = "portfolio_id"))
    @MapKeyColumn(name = "stock_ticker")
    @Column(name = "quantity")
    private Map<String, Double> stockMap = new HashMap<>();


    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public User getUser() {
        return user;
    }

    public Map<String, Double> getStockMap() {
        return stockMap;
    }
//
    public void setName(String name) {
        this.name = name;
    }
//
    public void setStockMap(Map<String, Double> stockMap) {
        this.stockMap = stockMap;
    }

    public double getValue() {
        return value;
    }

    public void setValue(double value) {
        this.value = value;
    }

    public Portfolio(@NonNull String name, double value, Map<String, Double> stockMap) {
        this.name = name;
        this.value = value;
        this.stockMap = stockMap;
    }

    public Portfolio(){}

}

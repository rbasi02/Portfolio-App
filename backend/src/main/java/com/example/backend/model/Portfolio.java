package com.example.backend.model;



import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import com.example.backend.API;
import java.util.stream.Collectors;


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



    private double currentValue;



    private double initialValue;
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

    public double getInitialValue() {
        return initialValue;
    }

    public void setInitialValue(double initialValue) {
        this.initialValue = initialValue;
    }

    public double getCurrentValue() {
        calculateCurrentValue();
        return currentValue;
    }

    public void setCurrentValue(double currentValue) {
        this.currentValue = currentValue;
    }


    public void calculateCurrentValue() {

        double totalValue = 0.0;

        // Check if stockMap is empty
        if (stockMap.isEmpty()) {
            // If stockMap is empty, set portfolio value to 0 and return
            setCurrentValue(totalValue);
            return;
        }

        // Concatenate ticker symbols into a comma-separated string
        String tickers = String.join(",", stockMap.keySet());

        // Fetch prices of stocks in the portfolio
        Map<String, Double> prices = API.prices(tickers);

        // Initialize total value to 0

        // Iterate through each stock in the portfolio
        for (Map.Entry<String, Double> entry : stockMap.entrySet()) {
            String ticker = entry.getKey();
            double quantity = entry.getValue();

            // Get the price of the current stock
            Double price = prices.get(ticker);

            // If price is not available for the stock, skip it
            if (price == null) {
                continue;
            }

            // Calculate the value of the current stock (price * quantity) and add it to total value
            totalValue += price * quantity;
        }

        // Set the calculated total value to the portfolio
        setCurrentValue(totalValue);
    }


    public Portfolio(@NonNull String name, Map<String, Double> stockMap, double initialValue) {
        this.name = name;
        this.stockMap = stockMap;
        this.initialValue = initialValue;
        calculateCurrentValue();
    }

    public void addStock(String ticker, double quantity) {
        // Check if the stock ticker already exists in the portfolio
        if (stockMap.containsKey(ticker)) {
            // If the stock already exists, update its quantity by adding the new quantity
            double currentQuantity = stockMap.get(ticker);
            stockMap.put(ticker, currentQuantity + quantity);
        } else {
            // If the stock doesn't exist, add it to the portfolio with the specified quantity
            stockMap.put(ticker, quantity);
        }

        // Recalculate the portfolio value after adding the stock
        calculateCurrentValue();
    }

    public Portfolio(){}

}

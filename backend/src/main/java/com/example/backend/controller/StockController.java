package com.example.backend.controller;

import com.example.backend.API;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api")
public class StockController {
    @GetMapping("/stock/{ticker}")
    public ResponseEntity<?> getStockDetails(@PathVariable String ticker) {
        return new ResponseEntity<>(API.stockData(ticker), HttpStatus.OK);
    }

    @GetMapping("/stocks/{exchange}")
    public ResponseEntity<?> getStocksByExchange(@PathVariable String exchange) {
        return new ResponseEntity<>(API.getStockByExchange(exchange), HttpStatus.OK);
    }

    @GetMapping("/stocks/historical/{ticker}")
    public ResponseEntity<?> getHistoricalData(@PathVariable String ticker) throws IOException {
        Map<String, Double> historicalData = API.getHistoricalData(ticker);
        return new ResponseEntity<>(historicalData, HttpStatus.OK);
    }

}
package com.example.backend.controller;

import com.example.backend.API;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class StockController {

    private final String polygonApiBaseUrl = "https://api.polygon.io/v2/reference/news?ticker=";
    private final String financialModelingApiBaseUrl = "https://financialmodelingprep.com/api/v3/profile/";

    private final String polygonApiKey = "YOUR_POLYGON_API_KEY";
    private final String financialModelingApiKey = "YOUR_FINANCIAL_MODELING_API_KEY";

    @GetMapping("/stock/{ticker}")
    public ResponseEntity<?> getStockDetails(@PathVariable String ticker) {
        return new ResponseEntity<>(API.stockData(ticker), HttpStatus.OK);
    }

    @GetMapping("/stocks/{exchange}")
    public ResponseEntity<?> getStocksByExchange(@PathVariable String exchange) {
        return new ResponseEntity<>(API.getStockByExchange(exchange), HttpStatus.OK);
    }

}
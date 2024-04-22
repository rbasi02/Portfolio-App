package com.example.backend.controller;

import com.example.backend.API;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api")
public class StockController {
    @GetMapping("/stock/{ticker}")
    public ResponseEntity<?> getStockDetails(@PathVariable String ticker) {
        return new ResponseEntity<>(API.stockData(ticker), HttpStatus.OK);
    }


    @GetMapping("/stocks/historical/{ticker}")
    public ResponseEntity<?> getHistoricalData(@PathVariable String ticker) throws IOException {
        Map<String, Double> historicalData = API.getHistoricalData(ticker);
        return new ResponseEntity<>(historicalData, HttpStatus.OK);
    }

    @GetMapping("/search/{query}/{exchange}")
    public ResponseEntity<?> searchStocks(@PathVariable String query, @PathVariable String exchange) {
        ResponseEntity<?> responseEntity = API.search(query, exchange);
        return responseEntity;
    }


    @GetMapping("price/{ticker}")
    public ResponseEntity<?> getPrice(@PathVariable String ticker) {
        return new ResponseEntity<>(API.newStock(ticker), HttpStatus.OK);
    }

    @GetMapping("prices/{tickers}")
    public ResponseEntity<?> getPrices(@PathVariable String tickers) {
        Map<String, Double> prices = API.prices(tickers);
        return new ResponseEntity<>(prices, HttpStatus.OK);
    }

    @GetMapping("pb/{tickers}")
    public ResponseEntity<?> getPriceToBookRatios(@PathVariable String tickers) {
        Map<String, Double> ratios = API.priceToBookRatios(tickers);
        return new ResponseEntity<>(ratios, HttpStatus.OK);
    }



    @PostMapping("quantity")
    public List<Map<String, Object>> getQuantities(@RequestBody Map<String, Object> requestData) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> stockMap = (List<Map<String, Object>>) requestData.get("stockMap");
        double spend = Double.parseDouble((String) requestData.get("spend"));
        int risk = (int) requestData.get("risk");
        List<Map<String, Object>> updatedStockMap = API.getQuantityWithAmount(stockMap, spend, risk);

        return updatedStockMap;
    }

    @PostMapping("/historical")
    public ResponseEntity<Object> sendDataToFastAPI(@RequestBody Object[] stocksWithQuantities) {
        System.out.println(stocksWithQuantities);
        return API.getHistoricalPortfolio(stocksWithQuantities);
    }


}
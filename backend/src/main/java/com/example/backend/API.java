package com.example.backend;

import com.example.backend.model.SimplifiedStock;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.text.DecimalFormat;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.*;
import java.util.stream.Collectors;


public class API {

    private static String polygon_key = "FngloNTOlaPgj2X8UPTT9ykagToydicJ";
    private static String FMP_key = "D0W6TEyydCGcIKKwv6QA7s68C6EPCD1A";
    private static final DecimalFormat decfor = new DecimalFormat("0.00");


    public static SimplifiedStock newStock (String ticker) {

        String request = "https://financialmodelingprep.com/api/v3/quote/" + ticker + "?apikey=" + FMP_key;
        SimplifiedStock simplifiedStock = new SimplifiedStock();

        try {
            URL url = new URL(request);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();

            connection.setRequestProperty("accept", "application/json");

            InputStream responseStream = connection.getInputStream();

            ObjectMapper mapper = new ObjectMapper();

            JsonNode root = mapper.readTree(responseStream);

            Iterator<JsonNode> iterator = root.elements();
            while (iterator.hasNext()) {
                JsonNode node = iterator.next();

                simplifiedStock.setName(node.get("name").asText());
                simplifiedStock.setPrice(Double.valueOf(decfor.format(node.get("price").asDouble())));
                simplifiedStock.setSymbol(ticker);
            }
        } catch (Exception e) {
            System.out.println(e);
        }
        return simplifiedStock;

    }

    public static Map<String, Double> prices(String tickers) {
        String request = "https://financialmodelingprep.com/api/v3/quote/" + tickers + "?apikey=" + FMP_key;
        Map<String, Double> stockPrices = new HashMap<>();
        try {
            URL url = new URL(request);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();

            connection.setRequestProperty("accept", "application/json");

            InputStream responseStream = connection.getInputStream();

            ObjectMapper mapper = new ObjectMapper();

            JsonNode root = mapper.readTree(responseStream);

            Iterator<JsonNode> iterator = root.elements();
            while (iterator.hasNext()) {
                JsonNode node = iterator.next();
                String symbol = node.get("symbol").asText();
                double price = Double.parseDouble(decfor.format(node.get("price").asDouble()));
                stockPrices.put(symbol, price);
            }


        } catch (Exception e){
            System.out.println(e);
        }
        return stockPrices;
    }


    public static Map<String, Object> stockData (String ticker) {
        RestTemplate restTemplate = new RestTemplate();
        Map<String, Object> combinedData = new HashMap<>();
        String polygonApiUrl = "https://api.polygon.io/v2/reference/news?ticker=" + ticker + "&apiKey=" + polygon_key;
        String financialModelingApiUrl = "https://financialmodelingprep.com/api/v3/profile/" + ticker + "?apikey=" + FMP_key;


        // Fetch news from Polygon API
        try {
            Object newsData = restTemplate.getForObject(polygonApiUrl, Object.class);
            combinedData.put("news", newsData);

        }

        catch (Exception e) {
            System.out.println(e);
        }

        try {

            // Fetch profile from Financial Modeling Prep API
            Object profileData = restTemplate.getForObject(financialModelingApiUrl, Object.class);

            Map<String, Double> pbRatios = priceToBookRatios(ticker);
            combinedData.put("pbRatio", pbRatios.getOrDefault(ticker, 0.0));

            combinedData.put("profile", profileData);

        }
        catch (Exception e) {
            System.out.println(e);
        }
        return combinedData;
    }


    public static List<Map<String, Object>> getQuantityWithAmount(List<Map<String, Object>> stockMap, double spend, int risk) {
        if (stockMap == null || stockMap.isEmpty()) {
            throw new IllegalArgumentException("Stock map cannot be null or empty");
        }
        if (spend <= 0) {
            throw new IllegalArgumentException("Spend amount must be positive");
        }

        String tickers = stockMap.stream()
                .map(map -> (String) map.get("symbol"))
                .collect(Collectors.joining(","));

        String request = "http://localhost:8888/mpt/?risk=" + risk + "&tickers=" + tickers;
        try {
            ObjectMapper mapper = new ObjectMapper();
            URL url = new URL(request);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestProperty("accept", "application/json");

            try (InputStream responseStream = connection.getInputStream()) {
                JsonNode root = mapper.readTree(responseStream);
                DecimalFormat df = new DecimalFormat("#.##");

                // Iterate through each stock in the stockMap
                Iterator<Map<String, Object>> iterator = stockMap.iterator();
                while (iterator.hasNext()) {
                    Map<String, Object> stock = iterator.next();
                    String symbol = (String) stock.get("symbol");
                    JsonNode node = root.get(symbol);
                    if (node != null) {
                        double percentage = node.asDouble();
                        String priceAsString = String.valueOf(stock.get("price"));
                        double price = Double.parseDouble(priceAsString);
                        double quantity = (percentage * spend) / price;
                        quantity = Double.parseDouble(df.format(quantity));
                        // If quantity is 0, remove the stock from stockMap
                        if (quantity == 0) {
                            iterator.remove();
                        } else {
                            // Otherwise, update the quantity in the stock map
                            stock.put("quantity", quantity);
                        }
                    }
                }
            }

        } catch (Exception e) {
            // Handle exceptions gracefully
            throw new RuntimeException("An error occurred while processing stock data", e);
        }

        return stockMap;
    }

    public static Map<String, Double> getHistoricalData(String ticker) throws IOException {
        String request = "https://financialmodelingprep.com/api/v3/historical-chart/1day/" + ticker + "?apikey=" + FMP_key;
        Map<String, Double> stockDataMap = new HashMap<>();

        URL url = new URL(request);
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setRequestProperty("accept", "application/json");

        try (Scanner scanner = new Scanner(connection.getInputStream())) {
            StringBuilder responseBuilder = new StringBuilder();
            while (scanner.hasNextLine()) {
                responseBuilder.append(scanner.nextLine());
            }
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(responseBuilder.toString());

            if (rootNode.isArray()) {
                for (JsonNode dataNode : rootNode) {
                    String date = dataNode.get("date").asText().substring(0, 10); // Extract date only (remove time)
                    double close = dataNode.get("close").asDouble();
                    stockDataMap.put(date, close);
                }
            }
        } finally {
            connection.disconnect();
        }
        return stockDataMap;
    }

    public static ResponseEntity<?> search(String query, String exchange) {
        String request = "";
        if (exchange.toLowerCase().equals("all")) {
            request = "https://financialmodelingprep.com/api/v3/search?query=" + query + "&apikey=" + FMP_key;
        }
        else {
            request = "https://financialmodelingprep.com/api/v3/search?query=" + query + "&exchange=" + exchange + "&apikey=" + FMP_key;
        }

        RestTemplate restTemplate = new RestTemplate();

        try {
            ResponseEntity<String> response = restTemplate.getForEntity(request, String.class);
            if (response.getStatusCode() == HttpStatus.OK) {
                return ResponseEntity.ok(response.getBody());
            } else {
                return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to fetch stock data");
        }
    }

    public static ResponseEntity<Object> getHistoricalPortfolio(Object[] stocksWithQuantities) {
        System.out.println(stocksWithQuantities);
        RestTemplate restTemplate = new RestTemplate();
        String request = "http://localhost:8888/historical";

        try {
            // Send the data to the FastAPI backend
            ResponseEntity<Object> response = restTemplate.postForEntity(request, stocksWithQuantities, Object.class);
            return response;
        } catch (RestClientException e) {
            System.err.println("Failed to send data to FastAPI: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to send data to FastAPI: " + e.getMessage());
        }
    }

    public static Map<String, Double> priceToBookRatios(String tickers) {
        Map<String, Double> pbRatios = new HashMap<>();

        // Split the tickers by comma
        String[] tickerArray = tickers.split(",");

        for (String ticker : tickerArray) {
            try {
                // Construct the URL for the financial modeling API
                URL url = new URL("https://financialmodelingprep.com/api/v3/ratios/" + ticker + "?period=quarter" + "&apikey=" + FMP_key);

                // Open connection to the URL
                HttpURLConnection connection = (HttpURLConnection) url.openConnection();
                connection.setRequestMethod("GET");

                // Read the response
                BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream()));
                StringBuilder responseBuilder = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    responseBuilder.append(line);
                }
                reader.close();

                // Parse the JSON response using Jackson
                ObjectMapper mapper = new ObjectMapper();
                JsonNode rootNode = mapper.readTree(responseBuilder.toString());

                // Extract the price to book ratio from the first item in the response array
                if (rootNode.isArray() && rootNode.size() > 0) {
                    JsonNode firstItem = rootNode.get(0);
                    double priceToBookRatio = firstItem.get("priceToBookRatio").asDouble();
                    pbRatios.put(ticker, priceToBookRatio);
                }
                else {
                    pbRatios.put(ticker, 0.0);
                }
            } catch (Exception e) {
                // Handle any errors
                e.printStackTrace();
            }
        }

        return pbRatios;
    }

}

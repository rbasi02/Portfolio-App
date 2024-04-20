package com.example.backend.controller;


import com.example.backend.API;
import com.example.backend.dto.PortfolioDto;
import com.example.backend.model.Portfolio;
import com.example.backend.model.User;
import com.example.backend.repository.PortfolioRepository;
import com.example.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.security.Principal;
import java.util.*;

import static java.lang.Long.parseLong;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api")
public class PortfolioController {

    private final Logger log = LoggerFactory.getLogger(PortfolioController.class);
    private final PortfolioRepository portfolioRepository;
    private final UserRepository userRepository;

    public PortfolioController(PortfolioRepository portfolioRepository, UserRepository userRepository) {
        this.portfolioRepository = portfolioRepository;
        this.userRepository = userRepository;
    }


    @GetMapping("/portfolios")
    Collection<Portfolio> portfolios(Principal principal) {
        return portfolioRepository.findAllByUserId(principal.getName());
    }

    @GetMapping("/portfolio/{id}")
    public ResponseEntity<?> getPortfolio(@PathVariable Long id) {
        Optional<Portfolio> portfolio = portfolioRepository.findById(id);
        return portfolio.map(response -> ResponseEntity.ok().body(convertToDto(response)))
                .orElse(ResponseEntity.notFound().build());
    }



    // Convert Portfolio to PortfolioDto
    private PortfolioDto convertToDto(Portfolio portfolio) {
        return new PortfolioDto(portfolio.getId(), portfolio.getName(),portfolio.getStockMap(), portfolio.getCurrentValue(), portfolio.getInitialValue());
    }
    @PostMapping("/portfolio")
    ResponseEntity<Portfolio> createPortfolio(@Valid @RequestBody PortfolioDto portfolioDto,
                                              @AuthenticationPrincipal OAuth2User principal) throws URISyntaxException {
        try {
            log.info("Request to create portfolio: {}", portfolioDto);
            Map<String, Object> details = principal.getAttributes();
            String userId = details.get("sub").toString();
            Portfolio portfolio = new Portfolio(portfolioDto.getName(), portfolioDto.getStockMap(), portfolioDto.getInitialValue());

            // check to see if user already exists
            Optional<User> user = userRepository.findById(userId);
            portfolio.setUser(user.orElse(new User(userId,
                    details.get("name").toString(), details.get("email").toString())));

            Portfolio result = portfolioRepository.save(portfolio);


            return ResponseEntity.created(new URI("/api/portfolio/" + result.getId()))
                    .body(result);
        } catch (Exception e) {
            // Log the error message when access is denied (403 Forbidden)
            System.out.println("Access denied: {}" + e.getMessage());
            throw e; // Rethrow the exception to propagate it up the call stack
        }
    }

    @PutMapping("/portfolio/{id}")
    public ResponseEntity<Portfolio> updatePortfolio(@PathVariable Long id,
                                                     @Valid @RequestBody PortfolioDto portfolioDto,
                                                     @AuthenticationPrincipal OAuth2User principal) throws URISyntaxException {
        log.info("Request to update portfolio: {}", portfolioDto);
        Map<String, Object> details = principal.getAttributes();
        String userId = details.get("sub").toString();

        // Retrieve portfolio from database
        Optional<Portfolio> existingPortfolio = portfolioRepository.findById(id);
        if (existingPortfolio.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Portfolio portfolio = existingPortfolio.get();

        // Check if the portfolio belongs to the authenticated user
        if (!portfolio.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        portfolio.setStockMap(portfolioDto.getStockMap());
        portfolio.setName(portfolioDto.getName());
        portfolio.calculateCurrentValue();

        // Save updated portfolio
        Portfolio result = portfolioRepository.save(portfolio);

        // Return response
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/portfolio/{id}")
    public ResponseEntity<?> deletePortfolio(@PathVariable Long id) {
        log.info("Request to delete portfolio: {}", id);
        portfolioRepository.deleteById(id);
        return ResponseEntity.ok().build();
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



    @PostMapping("quantity")
    public List<Map<String, Object>> getQuantities(@RequestBody Map<String, Object> requestData) {
        // Extract data from the request body
        List<Map<String, Object>> stockMap = (List<Map<String, Object>>) requestData.get("stockMap");
        double spend = Double.parseDouble((String) requestData.get("spend"));
        int risk = (int) requestData.get("risk");
        List<Map<String, Object>> updatedStockMap = API.getQuantityWithAmount(stockMap, spend, risk);

        // Process the data as needed
        // Update the quantity values for each stock using stockMap
        // Update other logic using spend

        // Return the updated stockMap
        return updatedStockMap;
    }

    @PostMapping("/portfolio/{id}/add")
    public ResponseEntity<Portfolio> addStockToPortfolio(@PathVariable Long id,
                                                         @RequestParam String stockTicker,
                                                         @RequestParam double stockQuantity) {
        try {
            Optional<Portfolio> optionalPortfolio = portfolioRepository.findById(id);

            if (optionalPortfolio.isPresent()) {
                Portfolio portfolio = optionalPortfolio.get();
                portfolio.addStock(stockTicker, stockQuantity);
                portfolio.calculateCurrentValue(); // Recalculate portfolio value after adding the stock
                Portfolio savedPortfolio = portfolioRepository.save(portfolio);
                return ResponseEntity.ok(savedPortfolio);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/historical")
    public ResponseEntity<Object> sendDataToFastAPI(@RequestBody Object[] stocksWithQuantities) {
        System.out.println(stocksWithQuantities);
        return API.getHistoricalPortfolio(stocksWithQuantities);
    }

}

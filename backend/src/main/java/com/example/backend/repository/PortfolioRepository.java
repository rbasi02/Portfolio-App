package com.example.backend.repository;

import com.example.backend.model.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.ArrayList;
import java.util.List;

public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {

    List<Portfolio> findByName(String name);

    List<Portfolio> findAllByUserId(String userId);
}

package com.ai.backend.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ai.backend.Entity.Transaction;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    
}

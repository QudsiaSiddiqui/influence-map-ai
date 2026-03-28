package com.ai.backend.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.ai.backend.Entity.Transaction;
import com.ai.backend.Repository.TransactionRepository;
@Service
public class TransactionService {

    private final TransactionRepository repo;

    public TransactionService(TransactionRepository repo) {
        this.repo = repo;
    }

    public Transaction save(Transaction t) {
        return repo.save(t);
    }

    public List<Transaction> getAll() {
        return repo.findAll();
    }
}
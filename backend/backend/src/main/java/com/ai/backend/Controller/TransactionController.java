package com.ai.backend.Controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import com.ai.backend.Entity.Transaction;
import com.ai.backend.Service.TransactionService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/transactions")
public class TransactionController {
    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

    @PostMapping
    public Transaction addTransaction(@RequestBody Transaction t) {
        return service.save(t);
    }

    @GetMapping
    public List<Transaction> getAll() {
        return service.getAll();
    }

    @GetMapping("/analyze")
    public String analyzeTransactions() {

        List<Transaction> transactions = service.getAll();

        List<Map<String, String>> txnList = new ArrayList<>();

        for (Transaction t : transactions) {
            txnList.add(Map.of(
                "sender", t.getSender(),
                "receiver", t.getReceiver()
            ));
            }

        Map<String, Object> request = new HashMap<>();
        request.put("transactions", txnList);

                 RestTemplate restTemplate = new RestTemplate();

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);

                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

                ResponseEntity<String> response = restTemplate.postForEntity(
                        "http://localhost:8000/analyze",
                        entity,
                        String.class
                );

                return response.getBody();
    }
}

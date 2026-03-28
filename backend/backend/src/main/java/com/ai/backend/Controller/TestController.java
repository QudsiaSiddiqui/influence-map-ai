package com.ai.backend.Controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;

@CrossOrigin(origins = "*")
@RestController
public class TestController {

    @GetMapping("/test")
    public String testFastAPI() {

        RestTemplate restTemplate = new RestTemplate();

        String url = "http://localhost:8000/analyze";

        // Create request body
        Map<String, Object> request = new HashMap<>();

        List<Map<String, String>> transactions = new ArrayList<>();

        transactions.add(Map.of("sender", "A", "receiver", "B"));
        transactions.add(Map.of("sender", "B", "receiver", "C"));
        transactions.add(Map.of("sender", "C", "receiver", "A"));
        transactions.add(Map.of("sender", "D", "receiver", "E"));

        request.put("transactions", transactions);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

        return response.getBody();
    }
}
package com.poketracker.poketracker.controller;

import com.poketracker.poketracker.model.UserCard;
import com.poketracker.poketracker.service.CollectionService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/me/collection")
@CrossOrigin(origins = "*")
public class CollectionController {

    @Autowired
    private CollectionService collectionService;

    @GetMapping
    public List<UserCard> getCollection(Authentication authentication) {
        return collectionService.getUserCollection(authentication.getName());
    }

    @Transactional
    @PostMapping
    public ResponseEntity<String> addCard(
            @RequestBody Map<String, Object> body,
            Authentication authentication) {

        String cardApiId = (String) body.get("cardApiId");
        Integer quantity = body.get("quantity") != null ? (Integer) body.get("quantity") : 1;
        Double price = body.get("price") != null ? ((Number) body.get("price")).doubleValue() : null;

        collectionService.addCard(authentication.getName(), cardApiId, quantity, price);
        return ResponseEntity.ok("Carta adicionada à coleção!");
    }

    @Transactional
    @DeleteMapping("/{cardApiId}")
    public ResponseEntity<String> removeCard(
            @PathVariable String cardApiId,
            Authentication authentication) {
        collectionService.removeCard(authentication.getName(), cardApiId);
        return ResponseEntity.ok("Carta removida da coleção!");
    }
}

package com.poketracker.poketracker.controller;

import com.poketracker.poketracker.service.PokemonTcgService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cards")
@CrossOrigin(origins = "*")
public class PokemonTcgController {

    @Autowired
    private PokemonTcgService pokemonTcgService;

    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> searchCards(@RequestParam String name) {
        List<Map<String, Object>> cards = pokemonTcgService.searchCardsByName(name);

        if (cards.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(cards);
    }
}

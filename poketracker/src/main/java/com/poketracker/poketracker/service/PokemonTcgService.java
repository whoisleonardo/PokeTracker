package com.poketracker.poketracker.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
public class PokemonTcgService {

    private final RestTemplate restTemplate = new RestTemplate();

    public List<Map<String, Object>> searchCardsByName(String name) {
        String url = "https://api.pokemontcg.io/v2/cards?q=name:" + name;

        Map<String, Object> response = restTemplate.getForObject(url, Map.class);

        if (response == null || !response.containsKey("data")) {
            return Collections.emptyList();
        }

        List<Map<String, Object>> cards = (List<Map<String, Object>>) response.get("data");

        return cards.stream().map(card -> Map.of(
                "id", card.get("id"),
                "name", card.get("name"),
                "image", ((Map<String, Object>) card.get("images")).get("small")
        )).toList();
    }
}

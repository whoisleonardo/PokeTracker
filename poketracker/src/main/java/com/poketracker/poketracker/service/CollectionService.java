package com.poketracker.poketracker.service;

import com.poketracker.poketracker.model.User;
import com.poketracker.poketracker.model.UserCard;
import com.poketracker.poketracker.repository.UserCardRepository;
import com.poketracker.poketracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class CollectionService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserCardRepository userCardRepository;

    @Autowired
    private PokemonTcgService pokemonTcgService;

    public List<UserCard> getUserCollection(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        return userCardRepository.findByUser(user);
    }

    public void addCard(String username, String cardApiId, int quantity, Double price) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        try {
            Object cardDetails = pokemonTcgService.searchCardsByName(cardApiId);
            if (cardDetails == null) {
                throw new RuntimeException("Carta inválida ou não encontrada na API");
            }
        } catch (HttpClientErrorException e) {
            throw new RuntimeException("Erro ao buscar carta na API TCG: " + e.getStatusCode());
        }

        Optional<UserCard> existing = userCardRepository.findByUserAndCardApiId(user, cardApiId);
        if (existing.isPresent()) {
            UserCard card = existing.get();
            card.setQuantity(card.getQuantity() + quantity);
            if (price != null) {
                card.setPrice(BigDecimal.valueOf(price));
            }
            userCardRepository.save(card);
        } else {
            UserCard newCard = new UserCard();
            newCard.setUser(user);
            newCard.setCardApiId(cardApiId);
            newCard.setQuantity(quantity);
            newCard.setPrice(price != null ? BigDecimal.valueOf(price) : BigDecimal.valueOf(10.0));
            userCardRepository.save(newCard);
        }
    }

    public void removeCard(String username, String cardApiId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        UserCard userCard = userCardRepository.findByUserAndCardApiId(user, cardApiId)
                .orElseThrow(() -> new RuntimeException("Carta não encontrada na coleção"));

        userCardRepository.delete(userCard);
    }
}

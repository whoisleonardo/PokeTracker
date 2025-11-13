package com.poketracker.poketracker.model;

import com.poketracker.poketracker.model.User;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.Date;

@Entity
@Table(name = "user_cards")
public class UserCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "card_api_id", nullable = false, length = 50)
    private String cardApiId;

    @Column(nullable = false)
    private int quantity = 1;

    @Column(precision = 10, scale = 2)
    private BigDecimal price; // campo para o preço da carta

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "added_at", nullable = false, updatable = false)
    private Date addedAt = new Date();

    public UserCard() {}

    public UserCard(User user, String cardApiId, int quantity, BigDecimal price) {
        this.user = user;
        this.cardApiId = cardApiId;
        this.quantity = quantity;
        this.price = price;
        this.addedAt = new Date();
    }

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getCardApiId() { return cardApiId; }
    public void setCardApiId(String cardApiId) { this.cardApiId = cardApiId; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public Date getAddedAt() { return addedAt; }
    public void setAddedAt(Date addedAt) { this.addedAt = addedAt; }
}

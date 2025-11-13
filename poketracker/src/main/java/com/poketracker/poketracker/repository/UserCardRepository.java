package com.poketracker.poketracker.repository;

import com.poketracker.poketracker.model.User;
import com.poketracker.poketracker.model.UserCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserCardRepository extends JpaRepository<UserCard, Long> {
    List<UserCard> findByUser(User user);
    Optional<UserCard> findByUserAndCardApiId(User user, String cardApiId);
    void deleteByUserAndCardApiId(User user, String cardApiId);
}

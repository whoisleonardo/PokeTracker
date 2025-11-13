package com.poketracker.poketracker.controller;

import com.poketracker.poketracker.model.RefreshToken;
import com.poketracker.poketracker.model.User;
import com.poketracker.poketracker.security.JwtService;
import com.poketracker.poketracker.service.RefreshTokenService;
import com.poketracker.poketracker.service.UserService;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authManager;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @PostMapping("/register")
    public UserResponse register(@RequestBody RegisterRequest request) {
        try {
            User user = userService.registerUser(request.getUsername(), request.getEmail(), request.getPassword());
            return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getCreatedAt());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    // --- Login ---
    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        try {
            authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
            UserDetails userDetails = userService.loadUserByUsername(request.getUsername());
            String jwt = jwtService.generateToken(userDetails.getUsername());

            // 👇 Criar refresh token
            User user = userService.findByUsername(request.getUsername());
            String refreshToken = refreshTokenService.createRefreshToken(user).getToken();

            return new LoginResponse(jwt, refreshToken);
        } catch (AuthenticationException e) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.UNAUTHORIZED, "Usuário ou senha inválidos");
        }
    }

    @PostMapping("/refresh-token")
    public TokenResponse refreshToken(@RequestBody RefreshTokenRequest request) {
        String refreshToken = request.getRefreshToken();
        User user = userService.getUserByRefreshToken(refreshToken)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token inválido"));

        String newToken = jwtService.generateToken(user.getUsername());
        return new TokenResponse(newToken);
    }

    @Data
    static class RefreshTokenRequest {
        private String refreshToken;
    }


    // --- DTOs ---
    @Data
    static class RegisterRequest {
        private String username;
        private String email;
        private String password;
    }

    @Data
    static class LoginRequest {
        private String username;
        private String password;
    }

    @Data
    static class LoginResponse {
        private final String jwt;
        private final String refreshToken;
    }

    @Data
    static class TokenResponse {
        private final String token;
    }

    @Data
    static class UserResponse {
        private final Long id;
        private final String username;
        private final String email;
        private final java.time.LocalDateTime createdAt;
    }
}

package com.pointage.backend.controller;

import com.pointage.backend.dto.UserResponse;
import com.pointage.backend.dto.UserUpdateRequest;
import com.pointage.backend.model.User;
import com.pointage.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userRepository.findAll()
                .stream()
                .map(UserResponse::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable String id, @RequestBody UserUpdateRequest req) {
        return userRepository.findById(id).map(user -> {
            if (req.getNom() != null)       user.setNom(req.getNom());
            if (req.getPrenom() != null)    user.setPrenom(req.getPrenom());
            if (req.getEmail() != null)     user.setEmail(req.getEmail());
            if (req.getPoste() != null)     user.setPoste(req.getPoste());
            if (req.getTelephone() != null) user.setTelephone(req.getTelephone());
            if (req.getRole() != null)      user.setRole(req.getRole());
            if (req.getActif() != null)     user.setActif(req.getActif());
            userRepository.save(user);
            return ResponseEntity.ok(UserResponse.from(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}


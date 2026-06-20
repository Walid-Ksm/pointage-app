package com.pointage.backend.service;

import com.pointage.backend.dto.UserResponse;
import com.pointage.backend.dto.UserUpdateRequest;
import com.pointage.backend.model.User;
import com.pointage.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserResponse updateUser(String id, UserUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email déjà utilisé");
            }
            user.setEmail(request.getEmail());
        }

        if (request.getNom() != null) user.setNom(request.getNom());
        if (request.getPrenom() != null) user.setPrenom(request.getPrenom());
        if (request.getRole() != null) user.setRole(request.getRole());
        if (request.getTelephone() != null) user.setTelephone(request.getTelephone());
        if (request.getPoste() != null) user.setPoste(request.getPoste());
        if (request.getActif() != null) user.setActif(request.getActif());

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        return UserResponse.from(userRepository.save(user));
    }
}

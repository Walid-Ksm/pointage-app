package com.pointage.backend.dto;

import lombok.Data;

@Data
public class UserUpdateRequest {
    private String nom;
    private String prenom;
    private String email;
    private String password;
    private String role;
    private String telephone;
    private String poste;
    private Boolean actif;
}

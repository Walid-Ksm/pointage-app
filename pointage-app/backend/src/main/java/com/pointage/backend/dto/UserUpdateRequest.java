package com.pointage.backend.dto;

import lombok.Data;

@Data
public class UserUpdateRequest {
    private String nom;
    private String prenom;
    private String email;
    private String poste;
    private String telephone;
    private String role;
    private Boolean actif;
}

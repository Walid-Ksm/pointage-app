package com.pointage.backend.dto;

import com.pointage.backend.model.Conge;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class CongeResponse {
    private String id;
    private String userId;
    private String userNom;
    private String userPrenom;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String type;
    private String statut;
    private String motif;
    private String commentaireAdmin;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static CongeResponse from(Conge conge, String nom, String prenom) {
        CongeResponse r = new CongeResponse();
        r.setId(conge.getId());
        r.setUserId(conge.getUserId());
        r.setUserNom(nom);
        r.setUserPrenom(prenom);
        r.setDateDebut(conge.getDateDebut());
        r.setDateFin(conge.getDateFin());
        r.setType(conge.getType());
        r.setStatut(conge.getStatut());
        r.setMotif(conge.getMotif());
        r.setCommentaireAdmin(conge.getCommentaireAdmin());
        r.setCreatedAt(conge.getCreatedAt());
        r.setUpdatedAt(conge.getUpdatedAt());
        return r;
    }
}

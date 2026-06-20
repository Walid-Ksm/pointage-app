package com.pointage.backend.repository;

import com.pointage.backend.model.Conge;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface CongeRepository extends MongoRepository<Conge, String> {
    List<Conge> findByUserId(String userId);
    List<Conge> findByStatut(String statut);
    List<Conge> findByStatutAndUserId(String statut, String userId);
}
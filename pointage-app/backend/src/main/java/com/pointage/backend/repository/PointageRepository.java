package com.pointage.backend.repository;

import com.pointage.backend.model.Pointage;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PointageRepository extends MongoRepository<Pointage, String> {
    List<Pointage> findByUserId(String userId);
    List<Pointage> findByUserIdAndDate(String userId, LocalDate date);
    Optional<Pointage> findByUserIdAndDateAndHeureSortieIsNull(String userId, LocalDate date);
    List<Pointage> findByDate(LocalDate date);
    List<Pointage> findByDateBetween(LocalDate from, LocalDate to);
}
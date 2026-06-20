package com.pointage.backend.controller;

import com.pointage.backend.dto.CongeRequest;
import com.pointage.backend.dto.CongeResponse;
import com.pointage.backend.dto.DashboardStatsResponse;
import com.pointage.backend.model.Conge;
import com.pointage.backend.repository.CongeRepository;
import com.pointage.backend.repository.UserRepository;
import com.pointage.backend.service.CongeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/conge")
@RequiredArgsConstructor
public class CongeController {

    private final CongeService congeService;
    private final CongeRepository congeRepository;
    private final UserRepository userRepository;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse.LeaveStats> myLeaveStats() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        var user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        var approved = congeRepository.findByStatutAndUserId("VALIDE", user.getId());
        Map<String, Integer> byType = new HashMap<>();
        int totalDaysUsed = 0;
        for (var c : approved) {
            if (c.getDateDebut() != null && c.getDateFin() != null) {
                int days = (int) ChronoUnit.DAYS.between(c.getDateDebut(), c.getDateFin()) + 1;
                totalDaysUsed += days;
                byType.merge(c.getType(), days, Integer::sum);
            }
        }
        return ResponseEntity.ok(new DashboardStatsResponse.LeaveStats(totalDaysUsed, byType));
    }

    @PostMapping
    public ResponseEntity<Conge> demander(@RequestBody CongeRequest request) {
        return ResponseEntity.ok(congeService.demanderConge(request));
    }

    @GetMapping("/mes-conges")
    public ResponseEntity<List<Conge>> mesConges() {
        return ResponseEntity.ok(congeService.getMesConges());
    }

    @GetMapping("/admin/tous")
    public ResponseEntity<List<CongeResponse>> tous() {
        return ResponseEntity.ok(congeService.getTousLesConges());
    }

    @PutMapping("/admin/{id}/traiter")
    public ResponseEntity<Conge> traiter(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(congeService.traiterConge(
                id,
                body.get("statut"),
                body.get("commentaire")
        ));
    }
}
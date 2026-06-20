package com.pointage.backend.controller;

import com.pointage.backend.dto.DashboardStatsResponse;
import com.pointage.backend.dto.UserResponse;
import com.pointage.backend.dto.UserUpdateRequest;
import com.pointage.backend.model.Pointage;
import com.pointage.backend.repository.CongeRepository;
import com.pointage.backend.repository.PointageRepository;
import com.pointage.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final PointageRepository pointageRepository;
    private final CongeRepository congeRepository;

    // ── Dashboard Stats ───────────────────────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats(
            @RequestParam(required = false) String date) {

        LocalDate selectedDate = (date != null && !date.isBlank())
                ? LocalDate.parse(date, DateTimeFormatter.ISO_LOCAL_DATE)
                : LocalDate.now();

        // KPIs for selected date
        List<Pointage> dayPointages = pointageRepository.findByDate(selectedDate);
        int totalOnDate = dayPointages.size();
        int presentOnDate = (int) dayPointages.stream()
                .filter(p -> "PRESENT".equals(p.getStatut()) || "RETARD".equals(p.getStatut()))
                .count();
        int lateOnDate = (int) dayPointages.stream()
                .filter(p -> "RETARD".equals(p.getStatut()))
                .count();

        // Pending leave (always global)
        int pendingLeave = (int) congeRepository.findByStatut("EN_ATTENTE").stream().count();

        // Weekly attendance: Mon–Sun of the week containing selectedDate
        LocalDate monday = selectedDate.with(DayOfWeek.MONDAY);
        LocalDate sunday = monday.plusDays(6);
        List<Pointage> weekPointages = pointageRepository.findByDateBetween(monday, sunday);

        String[] dayNames = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
        List<DashboardStatsResponse.DayCount> weekly = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate d = monday.plusDays(i);
            final LocalDate fd = d;
            int count = (int) weekPointages.stream()
                    .filter(p -> fd.equals(p.getDate()))
                    .count();
            weekly.add(new DashboardStatsResponse.DayCount(
                    dayNames[i],
                    d.toString(),
                    count,
                    d.equals(selectedDate)
            ));
        }

        // Org-wide approved leave stats (calendar days used across all users)
        var approvedConges = congeRepository.findByStatut("VALIDE");
        Map<String, Integer> byType = new HashMap<>();
        int totalDaysUsed = 0;
        for (var c : approvedConges) {
            if (c.getDateDebut() != null && c.getDateFin() != null) {
                int days = (int) ChronoUnit.DAYS.between(c.getDateDebut(), c.getDateFin()) + 1;
                totalDaysUsed += days;
                byType.merge(c.getType(), days, Integer::sum);
            }
        }
        DashboardStatsResponse.LeaveStats leaveStats =
                new DashboardStatsResponse.LeaveStats(totalDaysUsed, byType);

        DashboardStatsResponse resp = new DashboardStatsResponse();
        resp.setTotalPointagesOnDate(totalOnDate);
        resp.setPresentOnDate(presentOnDate);
        resp.setLateOnDate(lateOnDate);
        resp.setPendingLeave(pendingLeave);
        resp.setWeeklyAttendance(weekly);
        resp.setLeaveStats(leaveStats);

        return ResponseEntity.ok(resp);
    }

    // ── User CRUD ─────────────────────────────────────────────────────────────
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

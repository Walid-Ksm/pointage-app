package com.pointage.backend.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class DashboardStatsResponse {

    private int totalPointagesOnDate;
    private int presentOnDate;
    private int lateOnDate;
    private int pendingLeave;

    // Leave balance (org-wide for admin, per-user for employee)
    private LeaveStats leaveStats;

    // Weekly breakdown: list of {day, count}
    private List<DayCount> weeklyAttendance;

    @Data
    public static class DayCount {
        private String day;   // e.g. "Mon"
        private String date;  // ISO date string "2026-06-16"
        private int count;
        private boolean isSelected;

        public DayCount(String day, String date, int count, boolean isSelected) {
            this.day = day;
            this.date = date;
            this.count = count;
            this.isSelected = isSelected;
        }
    }

    @Data
    public static class LeaveStats {
        private static final int TOTAL_DAYS = 30;
        private int totalDays = TOTAL_DAYS;
        private int daysUsed;
        private int daysRemaining;
        private Map<String, Integer> byType; // e.g. {"ANNUEL": 5, "MALADIE": 2}

        public LeaveStats(int daysUsed, Map<String, Integer> byType) {
            this.daysUsed = daysUsed;
            this.daysRemaining = Math.max(0, TOTAL_DAYS - daysUsed);
            this.byType = byType;
        }
    }
}

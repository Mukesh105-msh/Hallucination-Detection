package com.project.backend.controller;

import com.project.backend.model.AuditLog;
import com.project.backend.repository.AuditLogRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AuditController {

    private final AuditLogRepository auditLogRepository;

    public AuditController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * Get all audit logs (paginated would be better for production,
     * but keeping simple for demo/final-year project).
     */
    @GetMapping("/audit")
    public ResponseEntity<List<Map<String, Object>>> getAuditLogs() {
        List<AuditLog> logs = auditLogRepository.findAllByOrderByTimestampDesc();

        List<Map<String, Object>> result = logs.stream().map(log -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", log.getId());
            entry.put("userEmail", log.getUserEmail());
            entry.put("question", log.getQuestion());
            entry.put("rawAnswer", log.getRawAnswer());
            entry.put("verifiedAnswer", log.getVerifiedAnswer());
            entry.put("finalAnswer", log.getFinalAnswer());
            entry.put("riskLevel", log.getRiskLevel());
            entry.put("confidence", log.getConfidence());
            entry.put("claimType", log.getClaimType());
            entry.put("hallucinationType", log.getHallucinationType());
            entry.put("pubmedCount", log.getPubmedCount());
            entry.put("explanation", log.getExplanation());
            entry.put("timestamp", log.getTimestamp().toString());
            return entry;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    /**
     * Get risk distribution analytics for charts.
     */
    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        List<Map<String, Object>> riskDist = auditLogRepository.getRiskDistribution();
        long totalQueries = auditLogRepository.count();

        // Build a clean risk distribution map
        Map<String, Long> distribution = new LinkedHashMap<>();
        distribution.put("LOW", 0L);
        distribution.put("MEDIUM", 0L);
        distribution.put("HIGH", 0L);

        for (Map<String, Object> row : riskDist) {
            String risk = (String) row.get("risk");
            Long count = (Long) row.get("count");
            if (risk != null) {
                distribution.put(risk, count);
            }
        }

        Map<String, Object> analytics = new LinkedHashMap<>();
        analytics.put("totalQueries", totalQueries);
        analytics.put("riskDistribution", distribution);

        // Recent activity (last 10)
        List<AuditLog> recent = auditLogRepository.findAllByOrderByTimestampDesc();
        List<Map<String, Object>> recentList = recent.stream().limit(10).map(log -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("question", log.getQuestion());
            entry.put("risk", log.getRiskLevel());
            entry.put("confidence", log.getConfidence());
            entry.put("claimType", log.getClaimType());
            entry.put("timestamp", log.getTimestamp().toString());
            return entry;
        }).collect(Collectors.toList());

        analytics.put("recentActivity", recentList);

        return ResponseEntity.ok(analytics);
    }
}

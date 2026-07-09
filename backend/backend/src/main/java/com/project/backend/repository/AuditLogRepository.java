package com.project.backend.repository;

import com.project.backend.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Map;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findAllByOrderByTimestampDesc();

    List<AuditLog> findByUserEmailOrderByTimestampDesc(String userEmail);

    @Query("SELECT a.riskLevel AS risk, COUNT(a) AS count FROM AuditLog a GROUP BY a.riskLevel")
    List<Map<String, Object>> getRiskDistribution();
}

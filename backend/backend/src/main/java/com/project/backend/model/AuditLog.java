package com.project.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userEmail;

    @Column(length = 1000)
    private String question;

    @Column(length = 5000)
    private String rawAnswer;

    @Column(length = 5000)
    private String verifiedAnswer;

    @Column(length = 5000)
    private String finalAnswer;

    private String riskLevel;
    private int confidence;
    private String claimType;
    private String hallucinationType;
    private String medicalCategory;
    private int pubmedCount;

    @Column(length = 2000)
    private String explanation;

    private LocalDateTime timestamp = LocalDateTime.now();

    public AuditLog() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getRawAnswer() {
        return rawAnswer;
    }

    public void setRawAnswer(String rawAnswer) {
        this.rawAnswer = rawAnswer;
    }

    public String getVerifiedAnswer() {
        return verifiedAnswer;
    }

    public void setVerifiedAnswer(String verifiedAnswer) {
        this.verifiedAnswer = verifiedAnswer;
    }

    public String getFinalAnswer() {
        return finalAnswer;
    }

    public void setFinalAnswer(String finalAnswer) {
        this.finalAnswer = finalAnswer;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public int getConfidence() {
        return confidence;
    }

    public void setConfidence(int confidence) {
        this.confidence = confidence;
    }

    public String getClaimType() {
        return claimType;
    }

    public void setClaimType(String claimType) {
        this.claimType = claimType;
    }

    public String getHallucinationType() {
        return hallucinationType;
    }

    public void setHallucinationType(String hallucinationType) {
        this.hallucinationType = hallucinationType;
    }

    public int getPubmedCount() {
        return pubmedCount;
    }

    public void setPubmedCount(int pubmedCount) {
        this.pubmedCount = pubmedCount;
    }

    public String getMedicalCategory() {
        return medicalCategory;
    }

    public void setMedicalCategory(String medicalCategory) {
        this.medicalCategory = medicalCategory;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}

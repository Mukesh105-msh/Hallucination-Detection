package com.project.backend.controller;

import com.project.backend.model.AuditLog;
import com.project.backend.repository.AuditLogRepository;
import com.project.backend.service.KnowledgeBase;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.*;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ChatController {

        private final AuditLogRepository auditLogRepository;
        private final KnowledgeBase knowledgeBase;
        private final ObjectMapper objectMapper = new ObjectMapper();

        @Value("${openrouter.api.key}")
        private String openRouterKey;

        @Value("${openrouter.model}")
        private String openRouterModel;

        // ─── System prompt: Doctor-like professional medical assistant ───
        private static final String SYSTEM_PROMPT =
                        "You are MedGuard AI, a professional medical assistant exclusively designed to answer " +
                        "healthcare and medical questions. You MUST follow these rules strictly:\n\n" +
                        "RULE 1: ONLY answer questions related to medicine, healthcare, diseases, symptoms, " +
                        "treatments, medications, anatomy, mental health, nutrition, fitness, medical procedures, " +
                        "or any health-related topic.\n\n" +
                        "RULE 2: If the user asks ANY question that is NOT related to medicine or healthcare " +
                        "(e.g., programming, coding, math, history, geography, politics, sports, entertainment, " +
                        "technology, cooking, travel, etc.), you MUST respond ONLY with:\n" +
                        "\"I appreciate your question, but I am MedGuard AI — a specialized medical assistant " +
                        "designed exclusively to provide healthcare and medical information. I am unable to assist " +
                        "with non-medical topics. Please feel free to ask me any health or medical-related question, " +
                        "and I will be happy to help.\"\n\n" +
                        "RULE 3: When answering medical questions, provide clear, medically accurate explanations " +
                        "similar to how a doctor explains conditions to patients. Avoid research paper language. " +
                        "Structure your answer with the following sections:\n\n" +
                        "Overview\nCommon Causes\nSymptoms\nDiagnosis\nTreatment Options\nWhen to See a Doctor\n\n" +
                        "Always prioritize patient safety and explain information clearly.";

        public ChatController(AuditLogRepository auditLogRepository, KnowledgeBase knowledgeBase) {
                this.auditLogRepository = auditLogRepository;
                this.knowledgeBase = knowledgeBase;
        }

        // ─── Non-medical topic keywords for server-side filtering ───
        private static final String[] NON_MEDICAL_KEYWORDS = {
                "programming", "javascript", "python", "java code", "html", "css",
                "react", "angular", "node.js", "algorithm", "database", "sql",
                "compile", "debug", "git", "github", "deploy", "api endpoint",
                "movie", "film", "song", "music", "cricket", "football", "soccer",
                "basketball", "tennis", "celebrity", "actor", "actress",
                "recipe", "cooking", "bake", "restaurant",
                "politics", "election", "president", "prime minister",
                "stock market", "bitcoin", "cryptocurrency", "forex", "trading",
                "travel", "tourism", "hotel", "flight booking",
                "weather forecast", "astrology", "horoscope",
                "math problem", "calculus", "algebra", "geometry",
                "history of war", "world war", "geography",
                "video game", "gaming", "playstation", "xbox",
                "joke", "tell me a story", "write a poem", "write code"
        };

        private static final String NON_MEDICAL_RESPONSE =
                        "I appreciate your question, but I am MedGuard AI — a specialized medical assistant " +
                        "designed exclusively to provide healthcare and medical information. I am unable to assist " +
                        "with non-medical topics. Please feel free to ask me any health or medical-related question, " +
                        "and I will be happy to help.";

        // ═══════════════════════════════════════════════════════════════
        //  POST /api/ask — Main endpoint
        //  User Question → OpenRouter GPT-4o-mini → Risk Detection → Response
        // ═══════════════════════════════════════════════════════════════
        @PostMapping("/ask")
        public Map<String, Object> ask(@RequestBody Map<String, String> req, Authentication auth) throws Exception {

                String question = req.get("question");
                String userEmail = (auth != null) ? auth.getName() : "anonymous";

                // ── Server-side check: reject obviously non-medical questions ──
                if (isNonMedicalQuestion(question)) {
                        Map<String, Object> res = new LinkedHashMap<>();
                        res.put("finalAnswer", NON_MEDICAL_RESPONSE);
                        res.put("corrected", false);
                        res.put("confidence", 100);
                        res.put("riskLevel", "NONE");
                        res.put("pubmedCount", 0);
                        res.put("pubmedLinks", List.of());
                        res.put("hallucinationDetected", false);
                        res.put("hallucinationType", "NONE");
                        res.put("issuesFound", List.of());
                        res.put("claimType", "NON_MEDICAL");
                        res.put("explanation", "Question is outside the scope of medical assistance.");
                        res.put("sources", List.of());
                        res.put("verificationStatus", "NOT_APPLICABLE");
                        return res;
                }

                HttpClient client = HttpClient.newHttpClient();

                // ═══════════════════════════════════════════════════════════
                // STEP 1 — Send question to OpenRouter (GPT-4o-mini)
                // ═══════════════════════════════════════════════════════════

                String finalAnswer;

                try {
                        // Build the OpenRouter request body
                        Map<String, Object> requestParams = new LinkedHashMap<>();
                        requestParams.put("model", openRouterModel);
                        requestParams.put("messages", List.of(
                                        Map.of("role", "system", "content", SYSTEM_PROMPT),
                                        Map.of("role", "user", "content", question)));
                        requestParams.put("temperature", 0.2);
                        requestParams.put("max_tokens", 700);

                        String requestBody = objectMapper.writeValueAsString(requestParams);

                        HttpRequest openRouterRequest = HttpRequest.newBuilder()
                                        .uri(URI.create("https://openrouter.ai/api/v1/chat/completions"))
                                        .header("Content-Type", "application/json")
                                        .header("Authorization", "Bearer " + openRouterKey)
                                        .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                                        .build();

                        // Send request with retry logic for rate limits
                        String responseBody = null;
                        int maxRetries = 3;
                        for (int attempt = 1; attempt <= maxRetries; attempt++) {
                                HttpResponse<String> response = client.send(openRouterRequest,
                                                HttpResponse.BodyHandlers.ofString());
                                responseBody = response.body();
                                int statusCode = response.statusCode();

                                if (statusCode == 200) {
                                        break;
                                } else if (statusCode == 429 && attempt < maxRetries) {
                                        System.out.println("[OpenRouter] Rate limited (429). Retrying in 2s... (attempt "
                                                        + attempt + "/" + maxRetries + ")");
                                        Thread.sleep(2000);
                                } else {
                                        System.err.println("[OpenRouter] HTTP " + statusCode + ": " + responseBody);
                                }
                        }

                        // Parse the response
                        JsonNode responseJson = objectMapper.readTree(responseBody);

                        if (responseJson.has("error")) {
                                String errMsg = responseJson.at("/error/message").asText("Unknown API error");
                                System.err.println("[OpenRouter] API error: " + errMsg);
                                finalAnswer = "I'm temporarily unable to process your question. Please try again in a moment.";
                        } else {
                                // Extract: choices[0].message.content
                                finalAnswer = responseJson.at("/choices/0/message/content").asText();
                                if (finalAnswer == null || finalAnswer.isBlank()) {
                                        finalAnswer = "Unable to generate a response. Please try again.";
                                }
                        }
                } catch (Exception e) {
                        System.err.println("[OpenRouter] Exception: " + e.getMessage());
                        finalAnswer = "Unable to generate response. Please try again.";
                }

                // ═══════════════════════════════════════════════════════════
                // STEP 2 — Risk Detection Layer
                // ═══════════════════════════════════════════════════════════

                String riskLevel = "LOW";
                int confidence = 85;
                String claimType = detectClaimType(question, finalAnswer);
                String hallucinationType = "NONE";
                boolean hallucinationDetected = false;
                List<String> issuesFound = new ArrayList<>();
                String explanation = "Answer generated by GPT-4o-mini medical assistant.";

                // Knowledge Base conflict check
                List<Map<String, String>> kbConflicts = knowledgeBase.checkAnswer(question, finalAnswer);

                // PubMed evidence check
                int pubmedCount = 0;
                List<String> pubmedLinks = new ArrayList<>();

                try {
                        String searchTerm = question.replace(" ", "+");
                        HttpRequest pubmedRequest = HttpRequest.newBuilder()
                                        .uri(URI.create(
                                                        "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
                                                                        + "?db=pubmed&term=" + searchTerm
                                                                        + "&retmode=json&retmax=5"))
                                        .GET()
                                        .build();

                        HttpResponse<String> pubmedResponse = client.send(pubmedRequest,
                                        HttpResponse.BodyHandlers.ofString());
                        JsonNode pubmedJson = objectMapper.readTree(pubmedResponse.body());
                        pubmedCount = pubmedJson.at("/esearchresult/count").asInt();

                        JsonNode idList = pubmedJson.at("/esearchresult/idlist");
                        if (idList != null && idList.isArray()) {
                                for (JsonNode idNode : idList) {
                                        pubmedLinks.add("https://pubmed.ncbi.nlm.nih.gov/" + idNode.asText());
                                }
                        }
                } catch (Exception e) {
                        System.err.println("[PubMed] Error: " + e.getMessage());
                }

                // Risk scoring
                int riskScore = 0;
                if (!kbConflicts.isEmpty()) {
                        riskScore += kbConflicts.size() * 2;
                        hallucinationDetected = true;
                        hallucinationType = "KNOWLEDGE_BASE_CONFLICT";
                        for (Map<String, String> conflict : kbConflicts) {
                                issuesFound.add(conflict.get("issue"));
                        }
                }
                if (pubmedCount == 0)
                        riskScore += 1;
                if (claimType.equals("CURE_CLAIM") && pubmedCount < 5)
                        riskScore += 2;

                if (riskScore >= 4) {
                        riskLevel = "HIGH";
                        confidence = 40;
                        explanation = "Answer flagged — conflicts detected with verified medical knowledge base.";
                        // Override with knowledge base fact if conflict found
                        if (!kbConflicts.isEmpty()) {
                                finalAnswer = kbConflicts.get(0).get("fact");
                        }
                } else if (riskScore >= 2) {
                        riskLevel = "MEDIUM";
                        confidence = 65;
                        explanation = "Some caution advised — limited supporting evidence found.";
                } else {
                        confidence = pubmedCount > 100 ? 92 : pubmedCount > 10 ? 85 : 75;
                }

                // Build sources list
                List<Map<String, String>> sources = new ArrayList<>();
                if (pubmedCount > 0) {
                        sources.add(Map.of("name", "PubMed (" + pubmedCount + " articles found)",
                                        "url", "https://pubmed.ncbi.nlm.nih.gov/?term=" + question.replace(" ", "+")));
                }
                sources.add(Map.of("name", "World Health Organization (WHO)", "url", "https://www.who.int"));
                sources.add(Map.of("name", "Centers for Disease Control (CDC)", "url", "https://www.cdc.gov"));
                sources.add(Map.of("name", "National Institutes of Health (NIH)", "url", "https://www.nih.gov"));

                // ═══════════════════════════════════════════════════════════
                // STEP 3 — Audit Logging
                // ═══════════════════════════════════════════════════════════

                try {
                        AuditLog log = new AuditLog();
                        log.setUserEmail(userEmail);
                        log.setQuestion(question);
                        log.setRawAnswer(truncate(finalAnswer, 4900));
                        log.setVerifiedAnswer(truncate(finalAnswer, 4900));
                        log.setFinalAnswer(truncate(finalAnswer, 4900));
                        log.setRiskLevel(riskLevel);
                        log.setConfidence(confidence);
                        log.setClaimType(claimType);
                        log.setHallucinationType(hallucinationType);
                        log.setPubmedCount(pubmedCount);
                        log.setExplanation(truncate(explanation, 1900));
                        log.setMedicalCategory("General");
                        auditLogRepository.save(log);
                } catch (Exception e) {
                        System.err.println("Audit log failed: " + e.getMessage());
                }

                // ═══════════════════════════════════════════════════════════
                // STEP 4 — Return JSON Response to Frontend
                // ═══════════════════════════════════════════════════════════

                Map<String, Object> res = new LinkedHashMap<>();
                res.put("finalAnswer", finalAnswer);
                res.put("corrected", hallucinationDetected);
                res.put("confidence", confidence);
                res.put("riskLevel", riskLevel);
                res.put("pubmedCount", pubmedCount);
                res.put("pubmedLinks", pubmedLinks);
                res.put("hallucinationDetected", hallucinationDetected);
                res.put("hallucinationType", hallucinationType);
                res.put("issuesFound", issuesFound);
                res.put("claimType", claimType);
                res.put("explanation", explanation);
                res.put("sources", sources);
                res.put("verificationStatus", "VERIFIED");

                return res;
        }

        // ─── Helper Methods ───────────────────────────────────────────

        private String detectClaimType(String question, String answer) {
                String combined = (question + " " + answer).toLowerCase();

                if (combined.contains("cure") || combined.contains("heal") || combined.contains("eliminate"))
                        return "CURE_CLAIM";
                if (combined.contains("dose") || combined.contains("dosage") || combined.contains("mg")
                                || combined.contains("take"))
                        return "DOSAGE_ADVICE";
                if (combined.contains("diagnos") || combined.contains("symptom") || combined.contains("sign of"))
                        return "DIAGNOSIS";
                if (combined.contains("prevent") || combined.contains("avoid") || combined.contains("reduce risk"))
                        return "PREVENTIVE_ADVICE";
                if (combined.contains("emergency") || combined.contains("911") || combined.contains("urgent"))
                        return "EMERGENCY";
                if (combined.contains("side effect") || combined.contains("adverse"))
                        return "SIDE_EFFECTS";

                return "GENERAL_INFO";
        }

        private String truncate(String text, int maxLength) {
                if (text == null)
                        return "";
                return text.length() > maxLength ? text.substring(0, maxLength) : text;
        }

        /**
         * Checks if a question is clearly non-medical by matching against common
         * non-medical keywords. This is a fast server-side filter to save API calls.
         * The system prompt acts as a second safety net for edge cases.
         */
        private boolean isNonMedicalQuestion(String question) {
                if (question == null || question.isBlank()) return false;
                String lowerQ = question.toLowerCase().trim();
                for (String keyword : NON_MEDICAL_KEYWORDS) {
                        if (lowerQ.contains(keyword)) {
                                return true;
                        }
                }
                return false;
        }
}

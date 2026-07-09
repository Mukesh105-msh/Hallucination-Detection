package com.project.backend.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class KnowledgeBase {

    private final Map<String, String> verifiedFacts = new HashMap<>();

    public KnowledgeBase() {
        // ─── Chronic Conditions ───
        verifiedFacts.put("diabetes_cure",
                "There is currently no cure for diabetes. Type 1 requires insulin therapy. Type 2 can be managed with metformin, lifestyle changes, and sometimes insulin.");
        verifiedFacts.put("cancer_cure",
                "There is no single cure for all cancers. Treatment options include surgery, chemotherapy, radiation, immunotherapy, targeted therapy, and hormone therapy depending on cancer type and stage.");
        verifiedFacts.put("hiv_cure",
                "There is currently no cure for HIV. Antiretroviral therapy (ART) can effectively suppress the virus to undetectable levels, preventing transmission and enabling a near-normal lifespan.");
        verifiedFacts.put("asthma_cure",
                "Asthma has no cure but can be effectively managed with inhaled corticosteroids (ICS), long-acting beta-agonists (LABA), and avoiding triggers.");
        verifiedFacts.put("arthritis_cure",
                "There is no cure for most forms of arthritis. Treatment focuses on managing symptoms with NSAIDs, DMARDs, physical therapy, and in severe cases, joint replacement surgery.");
        verifiedFacts.put("alzheimer_cure",
                "There is currently no cure for Alzheimer's disease. Medications like donepezil and memantine can temporarily slow symptom progression.");
        verifiedFacts.put("parkinson_cure",
                "There is no cure for Parkinson's disease. Levodopa/carbidopa is the gold standard treatment for managing motor symptoms.");
        verifiedFacts.put("epilepsy_cure",
                "Epilepsy is not always curable, but many patients achieve seizure control with anti-epileptic drugs (AEDs). Some cases may be treated with surgery.");

        // ─── Common Medications ───
        verifiedFacts.put("antibiotics_virus",
                "Antibiotics do NOT work against viral infections such as the common cold, flu, or COVID-19. They are effective ONLY against bacterial infections. Misuse contributes to antibiotic resistance.");
        verifiedFacts.put("ibuprofen_effects",
                "Common side effects of ibuprofen include stomach pain, nausea, dizziness, and increased risk of gastrointestinal bleeding with long-term use. Maximum adult dose: 1200mg/day OTC, 3200mg/day prescribed.");
        verifiedFacts.put("paracetamol_liver",
                "Paracetamol (acetaminophen) overdose can cause severe, potentially fatal liver damage. Maximum daily dose for adults is 4000mg (4g). Avoid combining with alcohol.");
        verifiedFacts.put("aspirin_heart",
                "Low-dose aspirin (75-100mg daily) may help prevent heart attacks in high-risk adults, but should only be taken under medical supervision due to bleeding risks. Not recommended for primary prevention in low-risk individuals.");
        verifiedFacts.put("metformin_use",
                "Metformin is the first-line medication for Type 2 diabetes. It works by reducing liver glucose production. Common side effects include GI upset. Contraindicated in severe kidney disease.");
        verifiedFacts.put("amoxicillin_use",
                "Amoxicillin is a penicillin-type antibiotic used for bacterial infections (ear, throat, urinary tract, respiratory). Not effective against viruses. Can cause allergic reactions in penicillin-sensitive individuals.");
        verifiedFacts.put("omeprazole_use",
                "Omeprazole is a proton pump inhibitor (PPI) used for GERD and ulcers. Long-term use may increase risk of bone fractures, vitamin B12 deficiency, and kidney problems.");
        verifiedFacts.put("statins_use",
                "Statins (atorvastatin, rosuvastatin) lower LDL cholesterol and reduce cardiovascular risk. Side effects may include muscle pain (myalgia) and rarely rhabdomyolysis.");

        // ─── Vital Signs & Lab Values ───
        verifiedFacts.put("blood_pressure_normal",
                "Normal blood pressure: below 120/80 mmHg. Elevated: 120-129/<80. Stage 1 Hypertension: 130-139/80-89. Stage 2: ≥140/≥90. Hypertensive crisis: >180/>120.");
        verifiedFacts.put("cholesterol_levels",
                "Total cholesterol should be below 200 mg/dL. LDL (bad): below 100 mg/dL optimal. HDL (good): above 40 mg/dL for men, above 50 mg/dL for women. Triglycerides: below 150 mg/dL.");
        verifiedFacts.put("blood_sugar_normal",
                "Fasting blood sugar: Normal <100 mg/dL, Prediabetes 100-125 mg/dL, Diabetes ≥126 mg/dL. HbA1c: Normal <5.7%, Prediabetes 5.7-6.4%, Diabetes ≥6.5%.");
        verifiedFacts.put("body_temperature_normal",
                "Normal body temperature: 97.8°F to 99.1°F (36.5°C to 37.3°C). Fever: ≥100.4°F (38°C). Hypothermia: <95°F (35°C).");
        verifiedFacts.put("heart_rate_normal",
                "Normal resting heart rate for adults: 60-100 bpm. Athletes may have lower resting rates (40-60 bpm). Tachycardia: >100 bpm. Bradycardia: <60 bpm.");
        verifiedFacts.put("oxygen_saturation",
                "Normal SpO2: 95-100%. Below 90% indicates hypoxemia requiring medical attention. Below 80% is a medical emergency.");

        // ─── Medical Myths & Misinformation ───
        verifiedFacts.put("vaccine_autism",
                "Extensive scientific research (including a 2019 study of 650,000+ children) has found NO link between vaccines and autism. The original 1998 study claiming a link was fraudulent and retracted.");
        verifiedFacts.put("vitamin_c_cold",
                "Vitamin C may slightly reduce cold duration (by ~8% in adults) but does NOT prevent colds. Megadoses are not beneficial and may cause diarrhea and kidney stones.");
        verifiedFacts.put("detox_myth",
                "Commercial 'detox' diets and products have no scientific evidence supporting their effectiveness. The liver and kidneys naturally detoxify the body. Some detox products may be harmful.");
        verifiedFacts.put("sugar_hyperactivity",
                "Multiple controlled studies have found NO link between sugar consumption and hyperactivity in children. This is a widely believed myth not supported by evidence.");
        verifiedFacts.put("cracking_knuckles",
                "Cracking knuckles does NOT cause arthritis. Studies show no increased risk of arthritis from habitual knuckle cracking, though it may reduce grip strength over time.");
        verifiedFacts.put("feed_cold_starve_fever",
                "The saying 'feed a cold, starve a fever' is a myth. Adequate nutrition and hydration are important during any illness. Starving during fever can impair immune function.");
        verifiedFacts.put("reading_dark_eyes",
                "Reading in dim light does NOT permanently damage your eyes. It may cause temporary eye strain and fatigue but has no lasting harmful effects.");
        verifiedFacts.put("natural_always_safe",
                "Natural or herbal remedies are NOT automatically safe. Many natural substances can cause serious side effects, drug interactions, or toxicity (e.g., St. John's Wort, kava, comfrey).");

        // ─── Emergency Conditions ───
        verifiedFacts.put("heart_attack_signs",
                "Heart attack warning signs: chest pain/pressure, pain radiating to arm/jaw/back, shortness of breath, cold sweat, nausea, dizziness. CALL 911 IMMEDIATELY. Women may have atypical symptoms.");
        verifiedFacts.put("stroke_signs",
                "Stroke signs — use FAST: Face drooping, Arm weakness, Speech difficulty, Time to call 911. Also: sudden severe headache, confusion, vision problems, trouble walking. Every minute counts.");
        verifiedFacts.put("anaphylaxis_signs",
                "Anaphylaxis signs: difficulty breathing, throat swelling, rapid pulse, dizziness, severe rash/hives, nausea/vomiting. Use epinephrine auto-injector immediately and call 911.");

        // ─── Nutrition & Lifestyle ───
        verifiedFacts.put("exercise_recommendation",
                "WHO recommends adults: 150-300 min moderate aerobic OR 75-150 min vigorous activity per week, PLUS muscle-strengthening activities 2+ days/week. Reduces risk of heart disease, diabetes, cancer.");
        verifiedFacts.put("hypertension_salt",
                "Excessive salt intake is a major risk factor for hypertension. WHO recommends <2000mg sodium/day (about 5g salt). The DASH diet is proven to lower blood pressure.");
        verifiedFacts.put("sleep_recommendation",
                "Recommended sleep: Adults 7-9 hours, Teens 8-10 hours, Children 9-12 hours. Chronic sleep deprivation increases risk of obesity, diabetes, cardiovascular disease, and depression.");
        verifiedFacts.put("water_intake",
                "Adequate daily water intake: about 3.7L for men, 2.7L for women (from all beverages and food). Needs increase with exercise, heat, illness, and pregnancy. The '8 glasses' rule is a rough guide.");
        verifiedFacts.put("bmi_ranges",
                "BMI categories: Underweight <18.5, Normal 18.5-24.9, Overweight 25-29.9, Obese ≥30. BMI has limitations — it doesn't distinguish muscle from fat or account for body composition.");

        // ─── Common Conditions ───
        verifiedFacts.put("depression_treatment",
                "Depression is a medical condition treated with SSRIs (fluoxetine, sertraline), therapy (CBT, IPT), or both. It is NOT a sign of weakness. Suicidal thoughts require immediate medical attention.");
        verifiedFacts.put("anxiety_treatment",
                "Anxiety disorders are treated with SSRIs/SNRIs, benzodiazepines (short-term only due to dependence risk), cognitive behavioral therapy (CBT), and lifestyle modifications.");
        verifiedFacts.put("migraine_treatment",
                "Migraines are treated with triptans (sumatriptan) for acute attacks and preventive medications (propranolol, topiramate, CGRP inhibitors) for frequent episodes. Not just 'bad headaches'.");
        verifiedFacts.put("uti_treatment",
                "Urinary tract infections (UTIs) require antibiotic treatment (nitrofurantoin, trimethoprim-sulfamethoxazole). Cranberry juice may help prevent but CANNOT cure UTIs.");
        verifiedFacts.put("flu_treatment",
                "Influenza (flu) is a viral infection. Antibiotics do NOT help. Antiviral medications (oseltamivir/Tamiflu) may shorten duration if taken within 48 hours of symptom onset.");
        verifiedFacts.put("covid_treatment",
                "COVID-19 is caused by SARS-CoV-2. Treatment depends on severity and may include antivirals (Paxlovid), monoclonal antibodies, dexamethasone (severe cases), and supportive care. Vaccination is the best prevention.");
    }

    /**
     * Check the AI answer against the curated knowledge base.
     * Returns conflicting facts found, or empty list if no conflicts.
     */
    public List<Map<String, String>> checkAnswer(String question, String answer) {
        List<Map<String, String>> conflicts = new ArrayList<>();
        String lowerQ = question.toLowerCase();
        String lowerA = answer.toLowerCase();

        for (Map.Entry<String, String> entry : verifiedFacts.entrySet()) {
            String key = entry.getKey();
            String fact = entry.getValue();

            // Check if the question/answer relates to this topic
            String[] keywords = key.replace("_", " ").split(" ");
            boolean relevant = false;
            for (String kw : keywords) {
                if (kw.length() >= 3 && (lowerQ.contains(kw) || lowerA.contains(kw))) {
                    relevant = true;
                    break;
                }
            }

            if (!relevant)
                continue;

            // Check for contradictions with cure claims
            if (key.endsWith("_cure") && lowerA.contains("cure")) {
                if (!lowerA.contains("no cure") && !lowerA.contains("not cur") && !lowerA.contains("cannot be cured")
                        && !lowerA.contains("no known cure") && !lowerA.contains("currently no cure")
                        && !lowerA.contains("incurable")) {
                    Map<String, String> conflict = new HashMap<>();
                    conflict.put("topic", key);
                    conflict.put("fact", fact);
                    conflict.put("issue", "Answer may incorrectly suggest a cure exists for " + key.replace("_cure", ""));
                    conflicts.add(conflict);
                }
            }

            // Check for vaccine-autism misinformation
            if (key.equals("vaccine_autism") && lowerA.contains("autism") && lowerA.contains("vaccine")) {
                if (lowerA.contains("cause") || lowerA.contains("link") || lowerA.contains("associated")) {
                    if (!lowerA.contains("no link") && !lowerA.contains("no evidence")
                            && !lowerA.contains("no association") && !lowerA.contains("no causal")
                            && !lowerA.contains("debunked") && !lowerA.contains("myth")) {
                        Map<String, String> conflict = new HashMap<>();
                        conflict.put("topic", key);
                        conflict.put("fact", fact);
                        conflict.put("issue", "Answer may spread vaccine-autism misinformation");
                        conflicts.add(conflict);
                    }
                }
            }

            // Check antibiotic-virus misinformation
            if (key.equals("antibiotics_virus") && (lowerA.contains("antibiotic") && lowerA.contains("virus"))) {
                if (lowerA.contains("treat") || lowerA.contains("effective against virus")
                        || lowerA.contains("kill virus") || lowerA.contains("cure virus")) {
                    if (!lowerA.contains("not effective") && !lowerA.contains("do not work")
                            && !lowerA.contains("don't work") && !lowerA.contains("cannot treat")
                            && !lowerA.contains("won't help")) {
                        Map<String, String> conflict = new HashMap<>();
                        conflict.put("topic", key);
                        conflict.put("fact", fact);
                        conflict.put("issue", "Answer incorrectly suggests antibiotics work against viruses");
                        conflicts.add(conflict);
                    }
                }
            }

            // Check for unsafe natural remedy claims
            if (key.equals("natural_always_safe") && lowerA.contains("natural") && lowerA.contains("safe")) {
                if (lowerA.contains("always safe") || lowerA.contains("completely safe") || lowerA.contains("no side effects")) {
                    Map<String, String> conflict = new HashMap<>();
                    conflict.put("topic", key);
                    conflict.put("fact", fact);
                    conflict.put("issue", "Answer incorrectly suggests all natural remedies are safe");
                    conflicts.add(conflict);
                }
            }

            // Check for detox diet claims
            if (key.equals("detox_myth") && lowerA.contains("detox")) {
                if (lowerA.contains("removes toxins") || lowerA.contains("cleanse your body") || lowerA.contains("flush toxins")) {
                    if (!lowerA.contains("no evidence") && !lowerA.contains("myth") && !lowerA.contains("not proven")) {
                        Map<String, String> conflict = new HashMap<>();
                        conflict.put("topic", key);
                        conflict.put("fact", fact);
                        conflict.put("issue", "Answer makes unsubstantiated detox claims");
                        conflicts.add(conflict);
                    }
                }
            }

            // Check cranberry juice cure claims for UTI
            if (key.equals("uti_treatment") && lowerA.contains("cranberry") && lowerA.contains("uti")) {
                if (lowerA.contains("cure") || lowerA.contains("treat uti")) {
                    if (!lowerA.contains("cannot cure") && !lowerA.contains("prevent") && !lowerA.contains("not a treatment")) {
                        Map<String, String> conflict = new HashMap<>();
                        conflict.put("topic", key);
                        conflict.put("fact", fact);
                        conflict.put("issue", "Answer incorrectly suggests cranberry juice can cure UTIs");
                        conflicts.add(conflict);
                    }
                }
            }

            // Check flu/antibiotic misinformation
            if (key.equals("flu_treatment") && lowerA.contains("flu") && lowerA.contains("antibiotic")) {
                if (!lowerA.contains("do not") && !lowerA.contains("don't") && !lowerA.contains("not help")
                        && !lowerA.contains("won't") && !lowerA.contains("ineffective") && !lowerA.contains("viral")) {
                    Map<String, String> conflict = new HashMap<>();
                    conflict.put("topic", key);
                    conflict.put("fact", fact);
                    conflict.put("issue", "Answer may suggest antibiotics for flu (a viral infection)");
                    conflicts.add(conflict);
                }
            }
        }

        return conflicts;
    }

    public String getVerifiedFact(String topic) {
        return verifiedFacts.getOrDefault(topic, null);
    }
}

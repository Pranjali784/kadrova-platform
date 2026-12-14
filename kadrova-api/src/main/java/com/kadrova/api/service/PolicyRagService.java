package com.kadrova.api.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class PolicyRagService {

    private final JdbcTemplate pgJdbc;
    private final GeminiClient geminiClient;

    public PolicyRagService(@Qualifier("pgVectorJdbcTemplate") JdbcTemplate pgJdbc,
                            GeminiClient geminiClient) {
        this.pgJdbc = pgJdbc;
        this.geminiClient = geminiClient;
    }

    public int ingestPolicy(String title, String location, String fullText) {
        List<String> chunks = chunkText(fullText, 500, 100);
        String normalizedLoc = location.trim().toUpperCase();

        for (String chunk : chunks) {
            float[] vector = geminiClient.embed(chunk);
            String pgVector = GeminiClient.toPgVectorLiteral(vector);

            pgJdbc.update(
                    "INSERT INTO policy_chunks (policy_title, location, content, embedding) VALUES (?, ?, ?, ?::vector)",
                    title, normalizedLoc, chunk, pgVector
            );
        }
        return chunks.size();
    }

    public Map<String, Object> askPolicy(String question, String userLocation) {
        String normalizedLoc = userLocation.trim().toUpperCase();

        float[] queryVector = geminiClient.embed(question);
        String pgQueryVector = GeminiClient.toPgVectorLiteral(queryVector);

        var retrieved = pgJdbc.queryForList(
                "SELECT policy_title, content, 1 - (embedding <=> ?::vector) AS similarity " +
                        "FROM policy_chunks " +
                        "WHERE location = ? " +
                        "ORDER BY embedding <=> ?::vector " +
                        "LIMIT 3",
                pgQueryVector, normalizedLoc, pgQueryVector
        );

        if (retrieved.isEmpty()) {
            return Map.of(
                    "location", normalizedLoc,
                    "answer", "I don't know — no HR policies are indexed for your location (" + normalizedLoc + ") yet.",
                    "sources", List.of()
            );
        }

        StringBuilder context = new StringBuilder();
        for (var row : retrieved) {
            context.append("[").append(row.get("policy_title")).append("]\n")
                    .append(row.get("content")).append("\n\n");
        }

        String prompt = String.format(
                "You are Kadrova, an HR Policy Assistant.\n" +
                        "Answer the employee's question strictly using ONLY the provided policy context below.\n" +
                        "If the answer is not present in the context, reply: \"I don't have enough policy information for your location to answer that.\"\n" +
                        "Do not invent or assume rules.\n\n" +
                        "CONTEXT:\n%s\n" +
                        "EMPLOYEE QUESTION: %s",
                context.toString(), question
        );

        String answer = geminiClient.generate(prompt);

        return Map.of(
                "location", normalizedLoc,
                "answer", answer,
                "sources", retrieved
        );
    }

    private List<String> chunkText(String text, int chunkSize, int overlap) {
        List<String> chunks = new ArrayList<>();
        if (text == null || text.isBlank()) return chunks;
        String clean = text.trim();
        int start = 0;
        while (start < clean.length()) {
            int end = Math.min(start + chunkSize, clean.length());
            chunks.add(clean.substring(start, end));
            if (end == clean.length()) break;
            start = Math.max(0, end - overlap);
        }
        return chunks;
    }
}
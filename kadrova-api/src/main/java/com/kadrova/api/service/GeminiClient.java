package com.kadrova.api.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class GeminiClient {

    private final RestClient restClient = RestClient.create("https://generativelanguage.googleapis.com");

    @Value("${kadrova.gemini.api-key}")
    private String apiKey;

    @Value("${kadrova.gemini.embedding-model:gemini-embedding-001}")
    private String embeddingModel;

    @Value("${kadrova.gemini.chat-model:gemini-3.5-flash-lite}")
    private String chatModel;

    private List<String> chatCandidates() {
        Set<String> models = new LinkedHashSet<>();
        if (chatModel != null && !chatModel.isBlank()) {
            models.add(chatModel.trim());
        }
        models.add("gemini-3.5-flash-lite");
        models.add("gemini-3.8-flash");
        models.add("gemini-4-hydrogen");
        return new ArrayList<>(models);
    }

    private List<String> embeddingCandidates() {
        Set<String> models = new LinkedHashSet<>();
        if (embeddingModel != null && !embeddingModel.isBlank()) {
            models.add(embeddingModel.trim());
        }
        models.add("gemini-embedding-001");
        return new ArrayList<>(models);
    }

    public float[] embed(String text) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is missing! Export it before running.");
        }

        Exception lastError = null;
        for (String model : embeddingCandidates()) {
            try {
                Map<String, Object> body = Map.of(
                        "model", "models/" + model,
                        "content", Map.of("parts", List.of(Map.of("text", text))),
                        "outputDimensionality", 768
                );

                Map<?, ?> response = restClient.post()
                        .uri("/v1beta/models/{model}:embedContent?key={key}", model, apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(Map.class);

                Map<?, ?> embedding = (Map<?, ?>) response.get("embedding");
                List<?> values = (List<?>) embedding.get("values");
                float[] vector = new float[values.size()];
                for (int i = 0; i < values.size(); i++) {
                    vector[i] = ((Number) values.get(i)).floatValue();
                }
                return vector;
            } catch (Exception e) {
                lastError = e;
                System.out.println("Embedding model fallback: '" + model + "' failed (" + e.getMessage() + "), trying next...");
            }
        }
        throw new IllegalStateException("All embedding models failed", lastError);
    }

    public String generate(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is missing! Export it before running.");
        }

        Exception lastError = null;
        for (String model : chatCandidates()) {
            try {
                Map<String, Object> body = Map.of(
                        "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
                );

                Map<?, ?> response = restClient.post()
                        .uri("/v1beta/models/{model}:generateContent?key={key}", model, apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(Map.class);

                List<?> candidates = (List<?>) response.get("candidates");
                Map<?, ?> content = (Map<?, ?>) ((Map<?, ?>) candidates.get(0)).get("content");
                List<?> parts = (List<?>) content.get("parts");
                return String.valueOf(((Map<?, ?>) parts.get(0)).get("text"));
            } catch (Exception e) {
                lastError = e;
                System.out.println("Chat model fallback: '" + model + "' failed (" + e.getMessage() + "), trying next...");
            }
        }
        throw new IllegalStateException("All chat models failed", lastError);
    }

    public static String toPgVectorLiteral(float[] vector) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < vector.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(vector[i]);
        }
        sb.append("]");
        return sb.toString();
    }
}
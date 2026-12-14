package com.kadrova.api.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.sql.*;
import java.util.List;

@Service
public class AtsVectorStore {

    private final String url;
    private final String user;
    private final String password;

    public AtsVectorStore(
            @Value("${kadrova.pgvector.url}") String url,
            @Value("${kadrova.pgvector.username}") String user,
            @Value("${kadrova.pgvector.password}") String password
    ) {
        this.url = url;
        this.user = user;
        this.password = password;
        initSchema();
    }

    private Connection getConnection() throws SQLException {
        return DriverManager.getConnection(url, user, password);
    }

    private void initSchema() {
        String enableExtSql = "CREATE EXTENSION IF NOT EXISTS vector";
        String createTableSql = """
                CREATE TABLE IF NOT EXISTS ats_resume_vectors (
                    id BIGSERIAL PRIMARY KEY,
                    application_id BIGINT NOT NULL UNIQUE,
                    job_id BIGINT NOT NULL,
                    location VARCHAR(100),
                    content TEXT NOT NULL,
                    embedding vector(768) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """;
        String createIdxSql = """
                CREATE INDEX IF NOT EXISTS idx_ats_resume_job
                ON ats_resume_vectors (job_id)
                """;

        try (Connection conn = getConnection(); Statement st = conn.createStatement()) {
            st.execute(enableExtSql);
            st.execute(createTableSql);
            st.execute(createIdxSql);
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to initialize pgvector ATS schema: " + e.getMessage(), e);
        }
    }

    public void upsertApplicationVector(Long applicationId, Long jobId, String location, String resumeText, float[] embedding) {
        String deleteSql = "DELETE FROM ats_resume_vectors WHERE application_id = ?";
        String insertSql = """
                INSERT INTO ats_resume_vectors (application_id, job_id, location, content, embedding)
                VALUES (?, ?, ?, ?, ?::vector)
                """;

        String vecLiteral = GeminiClient.toPgVectorLiteral(embedding);

        try (Connection conn = getConnection()) {
            try (PreparedStatement del = conn.prepareStatement(deleteSql)) {
                del.setLong(1, applicationId);
                del.executeUpdate();
            }
            try (PreparedStatement ins = conn.prepareStatement(insertSql)) {
                ins.setLong(1, applicationId);
                ins.setLong(2, jobId);
                ins.setString(3, location);
                ins.setString(4, resumeText);
                ins.setString(5, vecLiteral);
                ins.executeUpdate();
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to store resume vector in pgvector: " + e.getMessage(), e);
        }
    }

    public Double computeSimilarityToJob(Long applicationId, float[] jobEmbedding) {
        String sql = """
                SELECT 1 - (embedding <=> ?::vector) AS similarity
                FROM ats_resume_vectors
                WHERE application_id = ?
                """;
        String vecLiteral = GeminiClient.toPgVectorLiteral(jobEmbedding);

        try (Connection conn = getConnection(); PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, vecLiteral);
            ps.setLong(2, applicationId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return rs.getDouble("similarity");
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to compute resume-to-job similarity: " + e.getMessage(), e);
        }
        return null;
    }

    public List<Long> rankApplicationIdsByJobSimilarity(Long jobId, float[] jobEmbedding, int limit) {
        String sql = """
                SELECT application_id
                FROM ats_resume_vectors
                WHERE job_id = ?
                ORDER BY embedding <=> ?::vector ASC
                LIMIT ?
                """;
        String vecLiteral = GeminiClient.toPgVectorLiteral(jobEmbedding);
        List<Long> rankedIds = new java.util.ArrayList<>();

        try (Connection conn = getConnection(); PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, jobId);
            ps.setString(2, vecLiteral);
            ps.setInt(3, limit);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    rankedIds.add(rs.getLong("application_id"));
                }
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to rank resumes by pgvector similarity: " + e.getMessage(), e);
        }
        return rankedIds;
    }
}

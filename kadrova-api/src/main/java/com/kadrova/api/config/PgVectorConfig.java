package com.kadrova.api.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import javax.sql.DataSource;

@Configuration
public class PgVectorConfig {

    @Bean(name = "pgVectorDataSource")
    public DataSource pgVectorDataSource(
            @Value("${kadrova.pgvector.url}") String url,
            @Value("${kadrova.pgvector.username}") String username,
            @Value("${kadrova.pgvector.password}") String password) {
        DriverManagerDataSource ds = new DriverManagerDataSource();
        ds.setDriverClassName("org.postgresql.Driver");
        ds.setUrl(url);
        ds.setUsername(username);
        ds.setPassword(password);
        return ds;
    }

    @Bean(name = "pgVectorJdbcTemplate")
    public JdbcTemplate pgVectorJdbcTemplate(@Qualifier("pgVectorDataSource") DataSource ds) {
        return new JdbcTemplate(ds);
    }

    // Automatically creates pgvector extension, table, and HNSW cosine index on startup
    @Bean
    CommandLineRunner initVectorSchema(@Qualifier("pgVectorJdbcTemplate") JdbcTemplate jdbc) {
        return args -> {
            jdbc.execute("CREATE EXTENSION IF NOT EXISTS vector");

            jdbc.execute("""
                CREATE TABLE IF NOT EXISTS policy_chunks (
                    id BIGSERIAL PRIMARY KEY,
                    policy_title VARCHAR(255) NOT NULL,
                    location VARCHAR(100) NOT NULL,
                    content TEXT NOT NULL,
                    embedding vector(768) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """);

            // HNSW index using cosine distance (<=>) for fast semantic search
            jdbc.execute("""
                CREATE INDEX IF NOT EXISTS idx_policy_chunks_hnsw
                ON policy_chunks USING hnsw (embedding vector_cosine_ops)
            """);
        };
    }
}

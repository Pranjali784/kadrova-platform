package com.kadrova.api.service;

import com.kadrova.api.dto.PolicyChatResponse;
import com.kadrova.api.dto.PolicyTextRequest;
import com.kadrova.api.entity.Employee;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.core.io.InputStreamResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class HrPolicyRagService {

    private final VectorStore vectorStore;
    private final ChatClient chatClient;
    private final TokenTextSplitter textSplitter;

    public HrPolicyRagService(VectorStore vectorStore, ChatClient.Builder chatClientBuilder) {
        this.vectorStore = vectorStore;
        this.chatClient = chatClientBuilder.build();
        this.textSplitter = TokenTextSplitter.builder()
                .withChunkSize(400)
                .withMinChunkSizeChars(100)
                .withMinChunkLengthToEmbed(5)
                .withMaxNumChunks(10000)
                .withKeepSeparator(true)
                .build();
    }

    public int ingestTextPolicy(PolicyTextRequest request) {
        Document rawDoc = new Document(
                request.content(),
                Map.of(
                        "title", request.title(),
                        "category", request.category(),
                        "location", request.location()
                )
        );
        List<Document> chunks = textSplitter.apply(List.of(rawDoc));
        vectorStore.add(chunks);
        return chunks.size();
    }

    public int ingestPdfPolicy(MultipartFile file, String title, String category, String location) throws IOException {
        PagePdfDocumentReader pdfReader = new PagePdfDocumentReader(new InputStreamResource(file.getInputStream()));
        List<Document> pages = pdfReader.get();

        pages.forEach(doc -> {
            doc.getMetadata().put("title", title);
            doc.getMetadata().put("category", category);
            doc.getMetadata().put("location", location);
        });

        List<Document> chunks = textSplitter.apply(pages);
        vectorStore.add(chunks);
        return chunks.size();
    }

    public PolicyChatResponse askPolicyQuestion(String question, Employee employee) {
        String userLocation = employee.getLocation();

        // Filter policies matching the employee's office location OR company-wide GLOBAL policies
        String filterExpression = String.format("location == '%s' || location == 'GLOBAL'", userLocation);

        SearchRequest searchRequest = SearchRequest.builder()
                .query(question)
                .topK(4)
                .similarityThreshold(0.55)
                .filterExpression(filterExpression)
                .build();

        List<Document> relevantDocs = vectorStore.similaritySearch(searchRequest);

        if (relevantDocs == null || relevantDocs.isEmpty()) {
            return new PolicyChatResponse(
                    "I could not find an approved Kadrova HR policy covering that topic for your location (" + userLocation + "). Please reach out to People Operations.",
                    userLocation,
                    List.of()
            );
        }

        String contextBlock = relevantDocs.stream()
                .map(doc -> "[Policy: " + doc.getMetadata().getOrDefault("title", "HR Policy") + "]\n" + doc.getText())
                .collect(Collectors.joining("\n\n---\n\n"));

        List<String> sources = relevantDocs.stream()
                .map(doc -> String.valueOf(doc.getMetadata().getOrDefault("title", "HR Policy")))
                .distinct()
                .toList();

        String systemPrompt = """
                You are Kadrova AI, the official enterprise HR Policy Assistant.
                Answer the employee's question strictly using the provided HR Policy Context below.
                Rules:
                1. Do NOT invent rules, numbers, or exceptions not explicitly present in the context.
                2. Cite the policy title naturally when answering.
                3. Keep answers clear, concise, and helpful for an employee.
                
                HR Policy Context:
                %s
                """.formatted(contextBlock);

        String answer = chatClient.prompt()
                .system(systemPrompt)
                .user(question)
                .call()
                .content();

        return new PolicyChatResponse(answer, userLocation, sources);
    }
}
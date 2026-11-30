package com.kadrova.api.service;

import com.kadrova.api.dto.AiCandidateEvaluation;
import com.kadrova.api.dto.ResumeScreeningResponse;
import com.kadrova.api.entity.Employee;
import com.kadrova.api.entity.ResumeScreening;
import com.kadrova.api.repository.ResumeScreeningRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResumeScreeningService {

    private final ChatClient chatClient;
    private final ResumeScreeningRepository screeningRepository;

    public ResumeScreeningService(ChatClient.Builder chatClientBuilder,
                                  ResumeScreeningRepository screeningRepository) {
        this.chatClient = chatClientBuilder.build();
        this.screeningRepository = screeningRepository;
    }

    public ResumeScreeningResponse screenPdfResume(MultipartFile resumeFile,
                                                   String jobTitle,
                                                   String jobDescription,
                                                   Employee hrUser) throws IOException {
        ByteArrayResource pdfResource = new ByteArrayResource(resumeFile.getBytes()) {
            @Override
            public String getFilename() {
                return resumeFile.getOriginalFilename();
            }
        };

        PagePdfDocumentReader pdfReader = new PagePdfDocumentReader(pdfResource);
        String resumeText = pdfReader.get().stream()
                .map(Document::getText)
                .collect(Collectors.joining("\n\n"));

        String promptText = """
                You are an expert technical recruiter and ATS evaluation engine for Kadrova.
                Evaluate the candidate's resume objectively against the target Job Description.

                Rules:
                - matchScore must be an integer between 0 and 100 based strictly on skill alignment, experience depth, and project relevance.
                - recommendation must be one of: STRONG_HIRE (85-100), HIRE (70-84), HOLD (50-69), REJECT (0-49).
                - If candidateEmail is not present in the resume, return "Not Provided".
                - Keep summary concise (2-3 sentences) highlighting key strengths and gaps.
                - Output strict valid JSON only. Never abbreviate arrays or use placeholders like "...", "<rest of skills>", or comments. List every item explicitly.

                Target Job Title: {jobTitle}
                Job Description:
                {jobDescription}

                Candidate Resume Text:
                {resumeText}
                """;

        AiCandidateEvaluation eval = chatClient.prompt()
                .user(u -> u.text(promptText)
                        .param("jobTitle", jobTitle)
                        .param("jobDescription", jobDescription)
                        .param("resumeText", resumeText))
                .call()
                .entity(AiCandidateEvaluation.class);

        ResumeScreening entity = new ResumeScreening();
        entity.setJobTitle(jobTitle);
        entity.setCandidateName(eval.candidateName());
        entity.setCandidateEmail(eval.candidateEmail());
        entity.setMatchScore(eval.matchScore());
        entity.setRecommendation(eval.recommendation());
        entity.setMatchedSkills(String.join(", ", eval.matchedSkills()));
        entity.setMissingSkills(String.join(", ", eval.missingSkills()));
        entity.setSummary(eval.summary());
        entity.setScreenedBy(hrUser.getEmail());

        ResumeScreening saved = screeningRepository.save(entity);
        return toResponse(saved);
    }

    public List<ResumeScreeningResponse> getRankedCandidates(String jobTitle) {
        return screeningRepository.findByJobTitleIgnoreCaseOrderByMatchScoreDesc(jobTitle)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ResumeScreeningResponse toResponse(ResumeScreening entity) {
        return new ResumeScreeningResponse(
                entity.getId(),
                entity.getJobTitle(),
                entity.getCandidateName(),
                entity.getCandidateEmail(),
                entity.getMatchScore(),
                entity.getRecommendation(),
                splitCsv(entity.getMatchedSkills()),
                splitCsv(entity.getMissingSkills()),
                entity.getSummary(),
                entity.getScreenedBy(),
                entity.getScreenedAt()
        );
    }

    private List<String> splitCsv(String value) {
        if (value == null || value.isBlank()) {
            return List.of();
        }
        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
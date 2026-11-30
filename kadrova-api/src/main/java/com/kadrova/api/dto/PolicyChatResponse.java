package com.kadrova.api.dto;

import java.util.List;

public record PolicyChatResponse(
        String answer,
        String appliedLocationFilter,
        List<String> sources
) {}
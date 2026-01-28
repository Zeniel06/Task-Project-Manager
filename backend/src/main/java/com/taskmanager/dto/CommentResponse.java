package com.taskmanager.dto;

import java.time.LocalDateTime;

public record CommentResponse(
        Long id,
        String text,
        Long authorId,
        String authorName,
        LocalDateTime createdAt
) {}

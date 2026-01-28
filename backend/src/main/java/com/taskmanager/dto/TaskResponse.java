package com.taskmanager.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TaskResponse(
        Long id,
        String title,
        String description,
        String status,
        String priority,
        LocalDateTime dueDate,
        Long projectId,
        String projectName,
        UserResponse assignee,
        List<CommentResponse> comments,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}

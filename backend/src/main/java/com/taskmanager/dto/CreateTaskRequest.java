package com.taskmanager.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record CreateTaskRequest(
        @NotBlank(message = "Title is required") String title,
        String description,
        String status,
        String priority,
        LocalDateTime dueDate,
        @NotNull(message = "Project ID is required") Long projectId,
        Long assigneeId
) {}

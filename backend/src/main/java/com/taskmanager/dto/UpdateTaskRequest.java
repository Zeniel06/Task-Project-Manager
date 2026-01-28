package com.taskmanager.dto;

import java.time.LocalDateTime;

public record UpdateTaskRequest(
        String title,
        String description,
        String status,
        String priority,
        LocalDateTime dueDate,
        Long assigneeId
) {}

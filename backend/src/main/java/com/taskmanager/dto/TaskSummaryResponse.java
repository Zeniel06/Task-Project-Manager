package com.taskmanager.dto;

import java.time.LocalDateTime;

public record TaskSummaryResponse(
        Long id,
        String title,
        String status,
        String priority,
        LocalDateTime dueDate,
        Long assigneeId,
        String assigneeName
) {}

package com.taskmanager.dto;

import java.util.List;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        UserResponse owner,
        List<TaskSummaryResponse> tasks
) {}

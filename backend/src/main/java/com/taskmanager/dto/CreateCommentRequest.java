package com.taskmanager.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateCommentRequest(
        @NotBlank(message = "Comment text is required") String text,
        @NotNull(message = "Author ID is required") Long authorId
) {}

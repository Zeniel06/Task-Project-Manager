package com.taskmanager.dto;

public record ProjectSummaryResponse(Long id, String name, String description, Long ownerId, String ownerName) {}

package com.taskmanager.controller;

import com.taskmanager.dto.*;
import com.taskmanager.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse create(@Valid @RequestBody CreateProjectRequest request) {
        return projectService.create(request);
    }

    @GetMapping("/{id}")
    public ProjectResponse getById(@PathVariable Long id) {
        return projectService.getById(id);
    }

    @GetMapping
    public List<ProjectSummaryResponse> findAll(
            @RequestParam(required = false) Long ownerId
    ) {
        if (ownerId != null) {
            return projectService.findByOwnerId(ownerId);
        }
        return projectService.findAll();
    }

    @GetMapping("/{id}/tasks")
    public List<TaskSummaryResponse> getTasks(
            @PathVariable Long id,
            @RequestParam(required = false) String status
    ) {
        if (status != null && !status.isBlank()) {
            var s = com.taskmanager.entity.Task.TaskStatus.valueOf(status.toUpperCase().replace("-", "_"));
            return projectService.getTasks(id, s);
        }
        return projectService.getTasks(id);
    }
}

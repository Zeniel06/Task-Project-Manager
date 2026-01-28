package com.taskmanager.service;

import com.taskmanager.dto.*;
import com.taskmanager.entity.Project;
import com.taskmanager.entity.Task;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final UserService userService;

    public ProjectService(ProjectRepository projectRepository, TaskRepository taskRepository, UserService userService) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.userService = userService;
    }

    @Transactional
    public ProjectResponse create(CreateProjectRequest req) {
        User owner = userService.findEntityById(req.ownerId());
        var project = new Project(req.name(), req.description(), owner);
        owner.getOwnedProjects().add(project);
        project = projectRepository.save(project);
        return toFullResponse(project);
    }

    public ProjectResponse getById(Long id) {
        return toFullResponse(findOrThrow(id));
    }

    public List<ProjectSummaryResponse> findAll() {
        return projectRepository.findAll().stream().map(this::toSummaryResponse).collect(Collectors.toList());
    }

    public List<ProjectSummaryResponse> findByOwnerId(Long ownerId) {
        return projectRepository.findByOwnerId(ownerId).stream().map(this::toSummaryResponse).collect(Collectors.toList());
    }

    public Project findEntityById(Long id) {
        return findOrThrow(id);
    }

    public List<TaskSummaryResponse> getTasks(Long projectId) {
        var project = findOrThrow(projectId);
        return project.getTasks().stream().map(this::toTaskSummary).collect(Collectors.toList());
    }

    public List<TaskSummaryResponse> getTasks(Long projectId, Task.TaskStatus status) {
        findOrThrow(projectId);
        return taskRepository.findByProjectIdAndStatus(projectId, status).stream()
                .map(this::toTaskSummary).collect(Collectors.toList());
    }

    private TaskSummaryResponse toTaskSummary(Task t) {
        return new TaskSummaryResponse(
                t.getId(), t.getTitle(), t.getStatus().name(), t.getPriority().name(),
                t.getDueDate(), t.getAssignee() != null ? t.getAssignee().getId() : null,
                t.getAssignee() != null ? t.getAssignee().getName() : null
        );
    }

    private Project findOrThrow(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", id));
    }

    private ProjectResponse toFullResponse(Project p) {
        var ownerResp = new UserResponse(p.getOwner().getId(), p.getOwner().getName(), p.getOwner().getEmail(), p.getOwner().getRole());
        var tasks = p.getTasks().stream().map(this::toTaskSummary).collect(Collectors.toList());
        return new ProjectResponse(p.getId(), p.getName(), p.getDescription(), ownerResp, tasks);
    }

    private ProjectSummaryResponse toSummaryResponse(Project p) {
        return new ProjectSummaryResponse(
                p.getId(), p.getName(), p.getDescription(),
                p.getOwner().getId(), p.getOwner().getName()
        );
    }
}

package com.taskmanager.service;

import com.taskmanager.dto.*;
import com.taskmanager.entity.Task;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.CommentRepository;
import com.taskmanager.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final CommentRepository commentRepository;
    private final ProjectService projectService;
    private final UserService userService;

    public TaskService(TaskRepository taskRepository, CommentRepository commentRepository,
                       ProjectService projectService, UserService userService) {
        this.taskRepository = taskRepository;
        this.commentRepository = commentRepository;
        this.projectService = projectService;
        this.userService = userService;
    }

    @Transactional
    public TaskResponse create(CreateTaskRequest req) {
        var project = projectService.findEntityById(req.projectId());
        var task = new Task(req.title(), req.description(), project);
        if (req.status() != null && !req.status().isBlank()) {
            task.setStatus(Task.TaskStatus.valueOf(req.status().toUpperCase().replace("-", "_")));
        }
        if (req.priority() != null && !req.priority().isBlank()) {
            task.setPriority(Task.TaskPriority.valueOf(req.priority().toUpperCase()));
        }
        task.setDueDate(req.dueDate());
        if (req.assigneeId() != null) {
            task.setAssignee(userService.findEntityById(req.assigneeId()));
        }
        task = taskRepository.save(task);
        return toResponse(task);
    }

    public TaskResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    public List<TaskSummaryResponse> findByProjectId(Long projectId) {
        return taskRepository.findByProjectId(projectId).stream()
                .map(t -> new TaskSummaryResponse(
                        t.getId(), t.getTitle(), t.getStatus().name(), t.getPriority().name(),
                        t.getDueDate(), t.getAssignee() != null ? t.getAssignee().getId() : null,
                        t.getAssignee() != null ? t.getAssignee().getName() : null
                )).collect(Collectors.toList());
    }

    public List<TaskSummaryResponse> findByProjectIdAndStatus(Long projectId, String status) {
        var s = Task.TaskStatus.valueOf(status.toUpperCase().replace("-", "_"));
        return taskRepository.findByProjectIdAndStatus(projectId, s).stream()
                .map(t -> new TaskSummaryResponse(
                        t.getId(), t.getTitle(), t.getStatus().name(), t.getPriority().name(),
                        t.getDueDate(), t.getAssignee() != null ? t.getAssignee().getId() : null,
                        t.getAssignee() != null ? t.getAssignee().getName() : null
                )).collect(Collectors.toList());
    }

    @Transactional
    public TaskResponse updateStatus(Long id, String status) {
        var task = findOrThrow(id);
        task.setStatus(Task.TaskStatus.valueOf(status.toUpperCase().replace("-", "_")));
        task.setUpdatedAt(LocalDateTime.now());
        task = taskRepository.save(task);
        return toResponse(task);
    }

    @Transactional
    public TaskResponse update(Long id, UpdateTaskRequest req) {
        var task = findOrThrow(id);
        if (req.title() != null && !req.title().isBlank()) task.setTitle(req.title());
        if (req.description() != null) task.setDescription(req.description());
        if (req.status() != null && !req.status().isBlank()) {
            task.setStatus(Task.TaskStatus.valueOf(req.status().toUpperCase().replace("-", "_")));
        }
        if (req.priority() != null && !req.priority().isBlank()) {
            task.setPriority(Task.TaskPriority.valueOf(req.priority().toUpperCase()));
        }
        if (req.dueDate() != null) task.setDueDate(req.dueDate());
        if (req.assigneeId() != null) {
            if (req.assigneeId() == 0) {
                task.setAssignee(null);
            } else {
                task.setAssignee(userService.findEntityById(req.assigneeId()));
            }
        }
        task.setUpdatedAt(LocalDateTime.now());
        task = taskRepository.save(task);
        return toResponse(task);
    }

    public Task findEntityById(Long id) {
        return findOrThrow(id);
    }

    private Task findOrThrow(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
    }

    private TaskResponse toResponse(Task t) {
        var assignee = t.getAssignee() != null
                ? new UserResponse(t.getAssignee().getId(), t.getAssignee().getName(), t.getAssignee().getEmail(), t.getAssignee().getRole())
                : null;
        var comments = commentRepository.findByTaskIdOrderByCreatedAtAsc(t.getId()).stream()
                .map(c -> new CommentResponse(c.getId(), c.getText(), c.getAuthor().getId(), c.getAuthor().getName(), c.getCreatedAt()))
                .collect(Collectors.toList());
        return new TaskResponse(
                t.getId(), t.getTitle(), t.getDescription(), t.getStatus().name(), t.getPriority().name(),
                t.getDueDate(), t.getProject().getId(), t.getProject().getName(), assignee,
                comments, t.getCreatedAt(), t.getUpdatedAt()
        );
    }
}

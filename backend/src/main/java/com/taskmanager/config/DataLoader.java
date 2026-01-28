package com.taskmanager.config;

import com.taskmanager.dto.CreateProjectRequest;
import com.taskmanager.dto.CreateTaskRequest;
import com.taskmanager.dto.CreateUserRequest;
import com.taskmanager.service.ProjectService;
import com.taskmanager.service.TaskService;
import com.taskmanager.service.UserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
public class DataLoader implements CommandLineRunner {

    private final UserService userService;
    private final ProjectService projectService;
    private final TaskService taskService;

    public DataLoader(UserService userService, ProjectService projectService, TaskService taskService) {
        this.userService = userService;
        this.projectService = projectService;
        this.taskService = taskService;
    }

    @Override
    public void run(String... args) {
        var alice = userService.create(new CreateUserRequest("Alice", "alice@example.com", "ADMIN"));
        var bob = userService.create(new CreateUserRequest("Bob", "bob@example.com", null));

        var p1 = projectService.create(new CreateProjectRequest("Website Redesign", "Modernize company website", alice.id()));
        var p2 = projectService.create(new CreateProjectRequest("Mobile App", "iOS and Android app", alice.id()));

        taskService.create(new CreateTaskRequest("Setup design system", "Define colors, typography, components", "TODO", "HIGH", null, p1.id(), bob.id()));
        taskService.create(new CreateTaskRequest("Implement homepage", "New landing page layout", "IN_PROGRESS", "MEDIUM", null, p1.id(), alice.id()));
        taskService.create(new CreateTaskRequest("API integration", "Connect frontend to backend", "TODO", "HIGH", null, p2.id(), null));
    }
}

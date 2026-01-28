package com.taskmanager.service;

import com.taskmanager.dto.CommentResponse;
import com.taskmanager.dto.CreateCommentRequest;
import com.taskmanager.entity.Comment;
import com.taskmanager.entity.Task;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.CommentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final TaskService taskService;
    private final UserService userService;

    public CommentService(CommentRepository commentRepository, TaskService taskService, UserService userService) {
        this.commentRepository = commentRepository;
        this.taskService = taskService;
        this.userService = userService;
    }

    @Transactional
    public CommentResponse create(Long taskId, CreateCommentRequest req) {
        Task task = taskService.findEntityById(taskId);
        User author = userService.findEntityById(req.authorId());
        var comment = new Comment(req.text(), author, task);
        comment = commentRepository.save(comment);
        task.getComments().add(comment);
        author.getComments().add(comment);
        return toResponse(comment);
    }

    public List<CommentResponse> findByTaskId(Long taskId) {
        return commentRepository.findByTaskIdOrderByCreatedAtAsc(taskId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    private CommentResponse toResponse(Comment c) {
        return new CommentResponse(
                c.getId(), c.getText(), c.getAuthor().getId(), c.getAuthor().getName(), c.getCreatedAt()
        );
    }
}

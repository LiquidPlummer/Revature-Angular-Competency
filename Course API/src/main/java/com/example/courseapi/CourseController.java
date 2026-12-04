package com.example.courseapi;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

  private static final long MAX_DELAY_MS = 10_000;

  private final CourseRepository repository;

  public CourseController(CourseRepository repository) {
    this.repository = repository;
  }

  /** Lists every course. {@code ?delay=2000} waits that many milliseconds first. */
  @GetMapping
  public List<Course> list(@RequestParam(defaultValue = "0") long delay) throws InterruptedException {
    if (delay > 0) {
      Thread.sleep(Math.min(delay, MAX_DELAY_MS));
    }
    return repository.findAll();
  }

  @GetMapping("/{id}")
  public Course get(@PathVariable int id) {
    return repository.findById(id).orElseThrow(() -> notFound(id));
  }

  @PostMapping
  public ResponseEntity<Course> create(@Valid @RequestBody Course course) {
    Course saved = repository.add(course);
    return ResponseEntity.created(URI.create("/api/courses/" + saved.id())).body(saved);
  }

  @PutMapping("/{id}")
  public Course replace(@PathVariable int id, @Valid @RequestBody Course course) {
    return repository.replace(id, course).orElseThrow(() -> notFound(id));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> delete(@PathVariable int id) {
    if (!repository.delete(id)) {
      throw notFound(id);
    }
    return ResponseEntity.noContent().build();
  }

  private ResponseStatusException notFound(int id) {
    return new ResponseStatusException(HttpStatus.NOT_FOUND, "No course with id " + id);
  }
}

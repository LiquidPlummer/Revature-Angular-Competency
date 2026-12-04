package com.example.courseapi;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Repository;

/**
 * Keeps the catalog in memory. There's no database: restarting the server resets the data to the
 * courses below.
 */
@Repository
public class CourseRepository {

  private final Map<Integer, Course> courses = new LinkedHashMap<>();
  private int nextId = 101;

  public CourseRepository() {
    add(new Course(null, "Angular Foundations", "Dana Reyes", LocalDate.of(2027, 1, 11), new BigDecimal("1200"), 3));
    add(new Course(null, "TypeScript Deep Dive", "Priya Raman", LocalDate.of(2027, 2, 8), new BigDecimal("950"), 12));
    add(new Course(null, "Testing Angular Apps", "Sam Ortiz", LocalDate.of(2027, 3, 1), new BigDecimal("1100"), 0));
    add(new Course(null, "Accessible Web Design", "Devon Blake", LocalDate.of(2027, 4, 12), new BigDecimal("800"), 15));
    add(new Course(null, "State Management Patterns", "Maya Chen", LocalDate.of(2027, 5, 3), new BigDecimal("1250"), 1));
  }

  public synchronized List<Course> findAll() {
    return new ArrayList<>(courses.values());
  }

  public synchronized Optional<Course> findById(int id) {
    return Optional.ofNullable(courses.get(id));
  }

  public synchronized Course add(Course course) {
    Course saved = course.withId(nextId++);
    courses.put(saved.id(), saved);
    return saved;
  }

  public synchronized Optional<Course> replace(int id, Course course) {
    if (!courses.containsKey(id)) {
      return Optional.empty();
    }
    Course saved = course.withId(id);
    courses.put(id, saved);
    return Optional.of(saved);
  }

  public synchronized boolean delete(int id) {
    return courses.remove(id) != null;
  }
}

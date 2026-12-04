package com.example.courseapi;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * A course in the catalog. The id is assigned by the server, so clients leave it out when
 * creating a course.
 */
public record Course(
    Integer id,
    @NotBlank String title,
    @NotBlank String instructor,
    @NotNull LocalDate startDate,
    @NotNull @PositiveOrZero BigDecimal tuition,
    @NotNull @PositiveOrZero Integer seatsLeft) {

  /** Returns a copy of this course with the given id. */
  public Course withId(int newId) {
    return new Course(newId, title, instructor, startDate, tuition, seatsLeft);
  }
}

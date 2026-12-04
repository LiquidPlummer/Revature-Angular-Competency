package com.example.courseapi;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * A stand-in for an endpoint that needs authentication. It accepts any {@code Authorization}
 * header and rejects requests without one. There are no real users or tokens.
 */
@RestController
public class MeController {

  @GetMapping("/api/me")
  public Map<String, String> me(@RequestHeader(name = "Authorization", required = false) String authorization) {
    if (authorization == null || authorization.isBlank()) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing Authorization header");
    }
    return Map.of("name", "Course Catalog User", "authorization", authorization);
  }
}

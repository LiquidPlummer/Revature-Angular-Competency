# Course API

A small REST service for the Angular course's HTTP labs and guided examples. It serves the same course catalog the earlier units hardcode in their services, so an Angular app can list, add, edit and delete courses over HTTP.

It keeps everything in memory, with no database. **Restarting the server resets the catalog** to the five starting courses, which is handy when we want a clean slate for a lab.

## Prerequisites

| Software | Required Version |
|---|---|
| JDK | 21 or later |

Check what's installed:

```bash
java -version
```

*Confirming that a JDK is installed, and which version.*

Maven doesn't need to be installed: the project includes the **Maven wrapper** (`mvnw`), which downloads the right version of Maven the first time it runs.

## Starting the Server

From this folder:

```bash
./mvnw spring-boot:run
```

*Building and starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

The first run takes a minute or two while dependencies download. The server is ready when the log shows `Tomcat started on port 8080`. Check it in a browser at <http://localhost:8080/api/courses>: we should see the catalog as JSON.

Leave it running while working on the Angular project, in its own terminal. Press **Ctrl+C** to stop it.

## Endpoints

All paths start with `http://localhost:8080/api`.

| Method and path | What it does | Responses |
|---|---|---|
| `GET /courses` | Lists every course. | `200` |
| `GET /courses?delay=2000` | Same, but waits 2000 ms first, so loading states are visible. Capped at 10 seconds. | `200` |
| `GET /courses/{id}` | Gets one course. | `200`, or `404` if there's no such course |
| `POST /courses` | Creates a course. The server assigns the `id`. | `201` with the new course, or `400` with field errors |
| `PUT /courses/{id}` | Replaces a course. | `200` with the updated course, `400` with field errors, or `404` |
| `DELETE /courses/{id}` | Removes a course. | `204` with no body, or `404` |
| `GET /me` | A stand-in for an endpoint that needs a login. Accepts any `Authorization` header. | `200`, or `401` if the header is missing |

*The whole API.*

### A Course

```json
{
  "id": 101,
  "title": "Angular Foundations",
  "instructor": "Dana Reyes",
  "startDate": "2027-01-11",
  "tuition": 1200,
  "seatsLeft": 3
}
```

*A course as the API sends and receives it. `startDate` is a `YYYY-MM-DD` string.*

When creating or replacing a course, send every field except `id`. `title` and `instructor` must not be blank, `startDate` is required, and `tuition` and `seatsLeft` must be zero or more.

### Errors

A request that fails validation gets a `400` listing each invalid field:

```json
{
  "message": "Validation failed",
  "errors": {
    "title": "must not be blank",
    "tuition": "must be greater than or equal to 0"
  }
}
```

*The response to a `POST` or `PUT` with invalid fields.*

Other errors use Spring Boot's standard error body, which includes the status and a `message`, such as `"No course with id 999"` for a `404`.

### Calling It from Angular

The API allows requests from `http://localhost:4200`, the Angular development server's default address, so an app running with `ng serve` can call it directly. Requests from any other origin are refused by the browser.

## The Code

The source is in `src/main/java/com/example/courseapi/`:

| File | Role |
|---|---|
| `Course.java` | The course record, with its validation rules. |
| `CourseRepository.java` | Holds the catalog in memory and seeds the starting courses. |
| `CourseController.java` | The `/api/courses` endpoints. |
| `MeController.java` | The `/api/me` endpoint. |
| `ValidationErrors.java` | Turns validation failures into the `400` response above. |
| `CorsConfig.java` | Allows requests from `http://localhost:4200`. |

*Where each part of the API lives.*

No lab requires changing this code.

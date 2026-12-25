package com.cityissues;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CityIssuesApplicationTests {

	private static final String ADMIN = "admin@example.test";
	private static final String PASSWORD = "test-only-password";
	private static final EmbeddedPostgres POSTGRES = startPostgres();

	@Value("${local.server.port}")
	private int port;

	private static EmbeddedPostgres startPostgres() {
		try {
			return EmbeddedPostgres.start();
		} catch (IOException e) {
			throw new IllegalStateException(e);
		}
	}

	@DynamicPropertySource
	static void properties(DynamicPropertyRegistry registry) {
		registry.add("spring.datasource.url", () -> POSTGRES.getJdbcUrl("postgres", "postgres"));
		registry.add("spring.datasource.username", () -> "postgres");
		registry.add("spring.datasource.password", () -> "");
		registry.add("app.jwt.secret", () -> Base64.getEncoder().encodeToString(new byte[32]));
		registry.add("app.bootstrap.email", () -> ADMIN);
		registry.add("app.bootstrap.password", () -> PASSWORD);
	}

	@AfterAll
	static void stopPostgres() throws IOException {
		POSTGRES.close();
	}

	@Test
	void citizenReportsAndEmployeeResolvesIssue() {
		var created = call(HttpMethod.POST, "/api/issues", null, issue());
		assertEquals(201, created.getStatusCode().value());
		String path = "/api/issues/" + created.getBody().get("id");
		String token = login(ADMIN);

		assertEquals(404, call(HttpMethod.GET, path + "/photo", token, null).getStatusCode().value());
		assertEquals(400, call(HttpMethod.PUT, path + "/status", token, Map.of("status", "WRONG"))
				.getStatusCode().value());
		var updated = call(HttpMethod.PUT, path + "/status", token, Map.of("status", "IN_PROGRESS"));
		assertEquals("IN_PROGRESS", updated.getBody().get("status"));

		List<?> history = list(path + "/history", token);
		assertEquals(2, history.size());
		assertEquals("IN_PROGRESS", ((Map<?, ?>) history.get(0)).get("newStatus"));
	}

	@Test
	void photoIsStoredAndInvalidPhotoIsRejected() throws IOException {
		var output = new ByteArrayOutputStream();
		ImageIO.write(new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB), "png", output);

		var created = upload(output.toByteArray());
		assertEquals(201, created.getStatusCode().value());
		byte[] photo = client().get().uri("/api/issues/{id}/photo", created.getBody().get("id"))
				.headers(headers -> headers.setBearerAuth(login(ADMIN)))
				.retrieve().body(byte[].class);
		assertArrayEquals(output.toByteArray(), photo);

		assertEquals(400, upload("not an image".getBytes()).getStatusCode().value());
	}

	@Test
	void missingOrWrongCredentialsReturn401() {
		assertEquals(401, call(HttpMethod.GET, "/api/issues", null, null).getStatusCode().value());
		assertEquals(401, call(HttpMethod.GET, "/api/issues", "invalid", null).getStatusCode().value());
		assertEquals(401, call(HttpMethod.POST, "/api/auth/login", null,
				Map.of("email", ADMIN, "password", "wrong")).getStatusCode().value());
	}

	@Test
	void adminManagesEmployees() {
		String admin = login(ADMIN);
		Object role = roleId(admin, "USER");
		var request = Map.of("firstName", "Test", "lastName", "Employee", "email", "employee@example.test",
				"password", PASSWORD, "roleId", role);

		var created = call(HttpMethod.POST, "/api/users", admin, request);
		assertEquals(201, created.getStatusCode().value());
		assertEquals(409, call(HttpMethod.POST, "/api/users", admin, request).getStatusCode().value());

		String employee = login("employee@example.test");
		assertEquals(200, client().get().uri("/api/issues").headers(h -> h.setBearerAuth(employee))
				.retrieve().toBodilessEntity().getStatusCode().value());
		assertEquals(403, call(HttpMethod.POST, "/api/users", employee, request).getStatusCode().value());

		String path = "/api/users/" + created.getBody().get("id");
		var update = Map.of("firstName", "Test", "lastName", "Employee", "email", "employee@example.test",
				"roleId", role, "active", false);
		assertEquals(200, call(HttpMethod.PUT, path, admin, update).getStatusCode().value());
		assertEquals(401, call(HttpMethod.GET, "/api/issues", employee, null).getStatusCode().value());

		assertEquals(204, call(HttpMethod.DELETE, path, admin, null).getStatusCode().value());
		assertEquals(404, call(HttpMethod.GET, path, admin, null).getStatusCode().value());
	}

	@Test
	void adminCannotLockThemselvesOut() {
		String token = login(ADMIN);
		Object id = list("/api/users", token).stream().map(user -> (Map<?, ?>) user)
				.filter(user -> ADMIN.equals(user.get("email"))).findFirst().orElseThrow().get("id");
		String path = "/api/users/" + id;

		assertEquals(400, call(HttpMethod.DELETE, path, token, null).getStatusCode().value());
		assertEquals(400, call(HttpMethod.PUT, path, token, Map.of("firstName", "A", "lastName", "B",
				"email", ADMIN, "roleId", roleId(token, "USER"), "active", true)).getStatusCode().value());
		assertEquals(400, call(HttpMethod.PUT, path, token, Map.of("firstName", "A", "lastName", "B",
				"email", ADMIN, "roleId", roleId(token, "ADMIN"), "active", false)).getStatusCode().value());
	}

	private RestClient client() {
		return RestClient.builder().baseUrl("http://localhost:" + port)
				.defaultStatusHandler(status -> true, (request, response) -> { })
				.build();
	}

	private ResponseEntity<Map> call(HttpMethod method, String path, String token, Object body) {
		var request = client().method(method).uri(path);
		if (token != null) request.headers(headers -> headers.setBearerAuth(token));
		if (body != null) request.contentType(MediaType.APPLICATION_JSON).body(body);
		return request.retrieve().toEntity(Map.class);
	}

	private List<?> list(String path, String token) {
		return client().get().uri(path).headers(headers -> headers.setBearerAuth(token))
				.retrieve().body(List.class);
	}

	private Object roleId(String token, String name) {
		return list("/api/users/roles", token).stream().map(role -> (Map<?, ?>) role)
				.filter(role -> name.equals(role.get("name"))).findFirst().orElseThrow().get("id");
	}

	private String login(String email) {
		var response = call(HttpMethod.POST, "/api/auth/login", null, Map.of("email", email, "password", PASSWORD));
		assertEquals(200, response.getStatusCode().value());
		return (String) response.getBody().get("token");
	}

	private Map<String, String> issue() {
		return Map.of("reporterName", "Test", "title", "Test", "description", "Test", "address", "Test 1");
	}

	private ResponseEntity<Map> upload(byte[] content) {
		var json = new HttpHeaders();
		json.setContentType(MediaType.APPLICATION_JSON);
		var parts = new LinkedMultiValueMap<String, Object>();
		parts.add("issue", new HttpEntity<>(issue(), json));
		parts.add("photo", new ByteArrayResource(content) {
			@Override
			public String getFilename() {
				return "photo.png";
			}
		});
		return client().post().uri("/api/issues").contentType(MediaType.MULTIPART_FORM_DATA).body(parts)
				.retrieve().toEntity(Map.class);
	}
}

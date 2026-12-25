package com.cityissues.service;

import com.cityissues.dto.RoleResponse;
import com.cityissues.dto.UserCreateRequest;
import com.cityissues.dto.UserResponse;
import com.cityissues.dto.UserUpdateRequest;
import com.cityissues.entity.Role;
import com.cityissues.entity.User;
import com.cityissues.mapper.UserMapper;
import com.cityissues.repository.RoleRepository;
import com.cityissues.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserMapper userMapper,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by("id"))
                .stream()
                .map(userMapper::toResponse)
                .toList();
    }

    public List<RoleResponse> getRoles() {
        return roleRepository.findAll(Sort.by("id"))
                .stream()
                .map(role -> new RoleResponse(role.getId(), role.getName()))
                .toList();
    }

    public UserResponse getUserById(Long id) {
        return userMapper.toResponse(findUser(id));
    }

    @Transactional
    public UserResponse createUser(UserCreateRequest request) {
        // BCrypt accepts at most 72 bytes, and some letters take more than one
        if (request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is too long");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw emailTaken();
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(findRole(request.getRoleId()))
                .active(true)
                .build();

        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UserUpdateRequest request, String currentEmail) {
        User user = findUser(id);
        Role role = findRole(request.getRoleId());

        // Administrators cannot lock themselves out, so one active admin always remains
        if (user.getEmail().equals(currentEmail)
                && (!request.getActive() || !role.getId().equals(user.getRole().getId()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "You cannot deactivate your own account or change its role");
        }
        if (!user.getEmail().equals(request.getEmail())
                && userRepository.existsByEmail(request.getEmail())) {
            throw emailTaken();
        }

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setRole(role);
        user.setActive(request.getActive());

        return userMapper.toResponse(userRepository.saveAndFlush(user));
    }

    @Transactional
    public void deleteUser(Long id, String currentEmail) {
        User user = findUser(id);
        if (user.getEmail().equals(currentEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot delete your own account");
        }
        userRepository.delete(user);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private Role findRole(Long id) {
        return roleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role not found"));
    }

    private ResponseStatusException emailTaken() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
    }
}

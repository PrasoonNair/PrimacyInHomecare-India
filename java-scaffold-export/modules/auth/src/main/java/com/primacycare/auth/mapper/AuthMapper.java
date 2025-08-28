package com.primacycare.auth.mapper;

import com.primacycare.auth.dto.*;
import com.primacycare.users.entity.User;
import org.mapstruct.*;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * MapStruct mapper for Auth module - Entity ↔ DTO mapping
 * Handles null-safe conversions, enum mapping, and date formatting
 */
@Mapper(
    componentModel = "spring",
    nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
    nullValueCheckStrategy = NullValueCheckStrategy.ALWAYS,
    unmappedTargetPolicy = ReportingPolicy.WARN
)
public interface AuthMapper {

    /**
     * User entity to DTO mapping
     */
    @Mapping(target = "role", expression = "java(mapRole(user.getRole()))")
    @Mapping(target = "status", expression = "java(mapStatus(user.getStatus()))")
    @Mapping(target = "lastLogin", source = "lastLogin", dateFormat = "yyyy-MM-dd'T'HH:mm:ss")
    @Mapping(target = "createdAt", source = "createdAt", dateFormat = "yyyy-MM-dd'T'HH:mm:ss")
    @Mapping(target = "updatedAt", source = "updatedAt", dateFormat = "yyyy-MM-dd'T'HH:mm:ss")
    UserDto toUserDto(User user);

    /**
     * User DTO to entity mapping
     */
    @Mapping(target = "role", expression = "java(mapRoleToEntity(dto.getRole()))")
    @Mapping(target = "status", expression = "java(mapStatusToEntity(dto.getStatus()))")
    @Mapping(target = "passwordHash", ignore = true) // Never map password from DTO
    @Mapping(target = "sessions", ignore = true)
    @Mapping(target = "grantedBy", ignore = true)
    User toUser(UserDto dto);

    /**
     * Create login response from user and tokens
     */
    @Mapping(target = "success", constant = "true")
    @Mapping(target = "user", source = "user")
    @Mapping(target = "token", source = "token")
    @Mapping(target = "refreshToken", source = "refreshToken")
    @Mapping(target = "expiresIn", source = "expiresIn")
    @Mapping(target = "expiresAt", expression = "java(calculateExpiryTime(expiresIn))")
    @Mapping(target = "message", constant = "Login successful")
    LoginResponseDto toLoginResponse(User user, String token, String refreshToken, Integer expiresIn);

    /**
     * Update user entity from DTO (partial update)
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "role", ignore = true) // Role changes require special handling
    void updateUserFromDto(@MappingTarget User entity, UserDto dto);

    // Helper methods for enum conversions
    default String mapRole(User.UserRole role) {
        return role != null ? role.name().toLowerCase() : null;
    }

    default User.UserRole mapRoleToEntity(String role) {
        if (role == null) return null;
        try {
            return User.UserRole.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException e) {
            // Handle snake_case to enum conversion
            return User.UserRole.valueOf(role.toUpperCase().replace("_", ""));
        }
    }

    default UserDto.UserStatus mapStatus(User.UserStatus status) {
        if (status == null) return null;
        return UserDto.UserStatus.valueOf(status.name());
    }

    default User.UserStatus mapStatusToEntity(UserDto.UserStatus status) {
        if (status == null) return null;
        return User.UserStatus.valueOf(status.name());
    }

    default Instant calculateExpiryTime(Integer expiresIn) {
        if (expiresIn == null) return null;
        return Instant.now().plusSeconds(expiresIn);
    }

    default LocalDateTime instantToLocalDateTime(Instant instant) {
        if (instant == null) return null;
        return LocalDateTime.ofInstant(instant, ZoneId.of("UTC"));
    }

    default Instant localDateTimeToInstant(LocalDateTime dateTime) {
        if (dateTime == null) return null;
        return dateTime.atZone(ZoneId.of("UTC")).toInstant();
    }
}
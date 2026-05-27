package com.volunteerconnect.dto.response;

import com.volunteerconnect.common.enums.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private Long userId;
    private String username;
    private Role role;
}


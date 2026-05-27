package com.volunteerconnect.dto.response;

import com.volunteerconnect.common.enums.Gender;
import com.volunteerconnect.common.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class UserProfileResponse {
    private Long id;
    private String username;
    private String realName;
    private Gender gender;
    private String phone;
    private String email;
    private String idCard;
    private String avatar;
    private Role role;
    private Integer status;
    private BigDecimal totalHours;
    private LocalDateTime createdAt;
}


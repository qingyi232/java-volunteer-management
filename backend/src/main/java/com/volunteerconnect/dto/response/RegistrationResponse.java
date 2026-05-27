package com.volunteerconnect.dto.response;

import com.volunteerconnect.common.enums.RegistrationStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class RegistrationResponse {
    private Long id;
    private Long activityId;
    private Long userId;
    private RegistrationStatus status;
    private String reason;
    private LocalDateTime createdAt;
    private LocalDateTime approvedAt;
}


package com.volunteerconnect.dto.response;

import com.volunteerconnect.common.enums.AttendanceStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class AttendanceResponse {
    private Long id;
    private Long registrationId;
    private Long activityId;
    private Long userId;
    private AttendanceStatus status;
    private LocalDateTime signTime;
    private BigDecimal hours;
    private String remark;
}


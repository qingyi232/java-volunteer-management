package com.volunteerconnect.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class StatisticsResponse {
    private Long userId;
    private String username;
    private String realName;
    private BigDecimal totalHours;
    private Long activityCount;
}


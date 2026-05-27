package com.volunteerconnect.dto.response;

import com.volunteerconnect.common.enums.ActivityStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ActivityResponse {
    private Long id;
    private String title;
    private String coverImage;
    private String description;
    private String location;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer capacity;
    private Integer enrolledCount;
    private ActivityStatus status;
    private String organizer;
    private String contactPhone;
}


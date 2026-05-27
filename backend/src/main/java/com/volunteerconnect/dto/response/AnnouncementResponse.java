package com.volunteerconnect.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AnnouncementResponse {
    private Long id;
    private String title;
    private String content;
    private Boolean pinned;
    private Long createdBy;
    private LocalDateTime createdAt;
}


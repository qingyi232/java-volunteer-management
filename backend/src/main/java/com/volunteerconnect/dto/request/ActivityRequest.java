package com.volunteerconnect.dto.request;

import com.volunteerconnect.common.enums.ActivityStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ActivityRequest {

    @NotBlank(message = "活动标题不能为空")
    private String title;

    private String coverImage;

    @NotBlank(message = "活动描述不能为空")
    private String description;

    @NotBlank(message = "活动地点不能为空")
    private String location;

    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endTime;

    @Positive(message = "活动容量必须为正数")
    private Integer capacity;

    private ActivityStatus status = ActivityStatus.PUBLISHED;

    private String organizer;

    private String contactPhone;
}


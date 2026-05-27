package com.volunteerconnect.dto.request;

import com.volunteerconnect.common.enums.AttendanceStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class AttendanceRequest {

    @NotNull(message = "报名ID不能为空")
    private Long registrationId;

    @NotNull(message = "活动ID不能为空")
    private Long activityId;

    @NotNull(message = "用户ID不能为空")
    private Long userId;

    @NotNull(message = "签到状态不能为空")
    private AttendanceStatus status;

    private LocalDateTime signTime;

    @DecimalMin(value = "0.0", inclusive = true, message = "服务时长不能为负数")
    private BigDecimal hours;

    private String remark;
}


package com.volunteerconnect.dto.request;

import com.volunteerconnect.common.enums.RegistrationStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewRegistrationRequest {

    @NotNull(message = "审核状态不能为空")
    private RegistrationStatus status;

    private String reason;
}


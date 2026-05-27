package com.volunteerconnect.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum RegistrationStatus {
    PENDING("待审核"),
    APPROVED("已通过"),
    REJECTED("已驳回"),
    CANCELLED("已取消");

    private final String label;
}


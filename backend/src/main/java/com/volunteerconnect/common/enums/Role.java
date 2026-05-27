package com.volunteerconnect.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum Role {
    ADMIN("管理员"),
    VOLUNTEER("志愿者");

    private final String label;
}


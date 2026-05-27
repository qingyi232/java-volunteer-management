package com.volunteerconnect.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum Gender {
    UNKNOWN("未知"),
    MALE("男"),
    FEMALE("女");

    private final String label;
}


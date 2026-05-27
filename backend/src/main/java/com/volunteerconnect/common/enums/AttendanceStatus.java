package com.volunteerconnect.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum AttendanceStatus {
    PRESENT("已签到"),
    ABSENT("缺席"),
    LEAVE("请假");

    private final String label;
}


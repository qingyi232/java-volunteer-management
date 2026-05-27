package com.volunteerconnect.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ActivityStatus {
    DRAFT("草稿"),
    PUBLISHED("已发布"),
    FULL("名额已满"),
    FINISHED("已结束"),
    CANCELLED("已取消");

    private final String label;
}


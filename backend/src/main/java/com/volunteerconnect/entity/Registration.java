package com.volunteerconnect.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.volunteerconnect.common.enums.RegistrationStatus;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("vol_registration")
public class Registration extends BaseEntity {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long activityId;
    private Long userId;
    private RegistrationStatus status;
    private String reason;
    private LocalDateTime approvedAt;
    private Long approvedBy;
}


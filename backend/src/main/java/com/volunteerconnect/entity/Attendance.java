package com.volunteerconnect.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.volunteerconnect.common.enums.AttendanceStatus;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("vol_attendance")
public class Attendance extends BaseEntity {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long registrationId;
    private Long activityId;
    private Long userId;
    private AttendanceStatus status;
    private LocalDateTime signTime;
    private BigDecimal hours;
    private String remark;
}


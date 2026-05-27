package com.volunteerconnect.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.volunteerconnect.common.enums.ActivityStatus;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("vol_activity")
public class Activity extends BaseEntity {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String title;
    private String coverImage;
    private String description;
    private String location;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer capacity;
    private Integer enrolledCount;
    private ActivityStatus status;
    private String organizer;
    private String contactPhone;
    private Long createdBy;
}


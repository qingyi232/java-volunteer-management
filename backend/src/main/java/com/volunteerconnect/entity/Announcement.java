package com.volunteerconnect.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("vol_announcement")
public class Announcement extends BaseEntity {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String title;
    private String content;
    private Long createdBy;
    private Integer pinned;
}


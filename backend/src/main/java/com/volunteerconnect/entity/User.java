package com.volunteerconnect.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.volunteerconnect.common.enums.Gender;
import com.volunteerconnect.common.enums.Role;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_user")
public class User extends BaseEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;

    private String password;

    private String realName;

    private Gender gender;

    private String phone;

    private String email;

    private String idCard;

    private String avatar;

    private Role role;

    private Integer status;

    private BigDecimal totalHours;
}


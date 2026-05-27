package com.volunteerconnect.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.volunteerconnect.common.enums.RegistrationStatus;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.dto.request.AttendanceRequest;
import com.volunteerconnect.dto.response.AttendanceResponse;
import com.volunteerconnect.entity.Attendance;
import com.volunteerconnect.entity.Registration;
import com.volunteerconnect.entity.User;
import com.volunteerconnect.mapper.AttendanceMapper;
import com.volunteerconnect.mapper.RegistrationMapper;
import com.volunteerconnect.mapper.UserMapper;
import com.volunteerconnect.service.AttendanceService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

@Service
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceMapper attendanceMapper;
    private final RegistrationMapper registrationMapper;
    private final UserMapper userMapper;

    public AttendanceServiceImpl(AttendanceMapper attendanceMapper,
                                 RegistrationMapper registrationMapper,
                                 UserMapper userMapper) {
        this.attendanceMapper = attendanceMapper;
        this.registrationMapper = registrationMapper;
        this.userMapper = userMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AttendanceResponse recordAttendance(Long operatorId, AttendanceRequest request) {
        Registration registration = getRegistration(request.getRegistrationId());
        if (!registration.getActivityId().equals(request.getActivityId()) ||
                !registration.getUserId().equals(request.getUserId())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "报名信息不匹配");
        }
        if (registration.getStatus() != RegistrationStatus.APPROVED) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "报名未通过，无法签到");
        }
        Attendance attendance = new Attendance();
        attendance.setRegistrationId(request.getRegistrationId());
        attendance.setActivityId(request.getActivityId());
        attendance.setUserId(request.getUserId());
        attendance.setStatus(request.getStatus());
        attendance.setSignTime(request.getSignTime() == null ? java.time.LocalDateTime.now() : request.getSignTime());
        attendance.setHours(request.getHours());
        attendance.setRemark(request.getRemark());
        attendanceMapper.insert(attendance);

        if (request.getHours() != null && request.getHours().compareTo(BigDecimal.ZERO) > 0) {
            User user = Optional.ofNullable(userMapper.selectById(request.getUserId()))
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "用户不存在"));
            BigDecimal updatedHours = Optional.ofNullable(user.getTotalHours()).orElse(BigDecimal.ZERO)
                    .add(request.getHours());
            user.setTotalHours(updatedHours);
            userMapper.updateById(user);
        }

        return toResponse(attendance);
    }

    @Override
    public IPage<AttendanceResponse> listAttendance(Long activityId, long page, long size) {
        LambdaQueryWrapper<Attendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Attendance::getActivityId, activityId).orderByDesc(Attendance::getCreatedAt);
        IPage<Attendance> data = attendanceMapper.selectPage(Page.of(page, size), wrapper);
        return data.convert(this::toResponse);
    }

    private Registration getRegistration(Long id) {
        return Optional.ofNullable(registrationMapper.selectById(id))
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "报名记录不存在"));
    }

    private AttendanceResponse toResponse(Attendance attendance) {
        return AttendanceResponse.builder()
                .id(attendance.getId())
                .registrationId(attendance.getRegistrationId())
                .activityId(attendance.getActivityId())
                .userId(attendance.getUserId())
                .status(attendance.getStatus())
                .signTime(attendance.getSignTime())
                .hours(attendance.getHours())
                .remark(attendance.getRemark())
                .build();
    }
}


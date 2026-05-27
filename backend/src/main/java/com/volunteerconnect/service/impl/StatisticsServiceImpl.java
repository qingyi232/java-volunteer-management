package com.volunteerconnect.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.dto.response.StatisticsResponse;
import com.volunteerconnect.entity.User;
import com.volunteerconnect.mapper.AttendanceMapper;
import com.volunteerconnect.mapper.UserMapper;
import com.volunteerconnect.service.StatisticsService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StatisticsServiceImpl implements StatisticsService {

    private final UserMapper userMapper;
    private final AttendanceMapper attendanceMapper;

    public StatisticsServiceImpl(UserMapper userMapper, AttendanceMapper attendanceMapper) {
        this.userMapper = userMapper;
        this.attendanceMapper = attendanceMapper;
    }

    @Override
    public List<StatisticsResponse> topVolunteers(int limit) {
        Page<User> page = Page.of(1, limit);
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(User::getTotalHours);
        List<User> users = userMapper.selectPage(page, wrapper).getRecords();
        return users.stream()
                .map(this::buildStats)
                .collect(Collectors.toList());
    }

    @Override
    public StatisticsResponse userSummary(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "用户不存在");
        }
        return buildStats(user);
    }

    private StatisticsResponse buildStats(User user) {
        Long activityCount = attendanceMapper.selectCount(new LambdaQueryWrapper<com.volunteerconnect.entity.Attendance>()
                .eq(com.volunteerconnect.entity.Attendance::getUserId, user.getId()));
        return StatisticsResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .realName(user.getRealName())
                .totalHours(user.getTotalHours())
                .activityCount(activityCount)
                .build();
    }
}


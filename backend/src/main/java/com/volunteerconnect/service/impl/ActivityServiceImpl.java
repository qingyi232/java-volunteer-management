package com.volunteerconnect.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.volunteerconnect.common.enums.ActivityStatus;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.dto.request.ActivityRequest;
import com.volunteerconnect.dto.response.ActivityResponse;
import com.volunteerconnect.entity.Activity;
import com.volunteerconnect.mapper.ActivityMapper;
import com.volunteerconnect.service.ActivityService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ActivityServiceImpl implements ActivityService {

    private final ActivityMapper activityMapper;

    public ActivityServiceImpl(ActivityMapper activityMapper) {
        this.activityMapper = activityMapper;
    }

    @Override
    public ActivityResponse createActivity(Long operatorId, ActivityRequest request) {
        Activity activity = new Activity();
        BeanUtils.copyProperties(request, activity);
        activity.setEnrolledCount(0);
        activity.setCreatedBy(operatorId);
        activityMapper.insert(activity);
        return toResponse(activity);
    }

    @Override
    public ActivityResponse updateActivity(Long activityId, ActivityRequest request) {
        Activity activity = getEntity(activityId);
        BeanUtils.copyProperties(request, activity);
        activityMapper.updateById(activity);
        return toResponse(activity);
    }

    @Override
    public ActivityResponse getActivity(Long id) {
        return toResponse(getEntity(id));
    }

    @Override
    public void deleteActivity(Long id) {
        getEntity(id);
        activityMapper.deleteById(id);
    }

    @Override
    public IPage<ActivityResponse> pageActivities(long page, long size, String keyword, String status) {
        LambdaQueryWrapper<Activity> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Activity::getTitle, keyword)
                    .or()
                    .like(Activity::getDescription, keyword);
        }
        if (status != null && !status.isBlank()) {
            wrapper.eq(Activity::getStatus, ActivityStatus.valueOf(status));
        }
        IPage<Activity> activityPage = activityMapper.selectPage(Page.of(page, size), wrapper);
        return activityPage.convert(this::toResponse);
    }

    private Activity getEntity(Long id) {
        return Optional.ofNullable(activityMapper.selectById(id))
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "活动不存在"));
    }

    private ActivityResponse toResponse(Activity activity) {
        return ActivityResponse.builder()
                .id(activity.getId())
                .title(activity.getTitle())
                .coverImage(activity.getCoverImage())
                .description(activity.getDescription())
                .location(activity.getLocation())
                .startTime(activity.getStartTime())
                .endTime(activity.getEndTime())
                .capacity(activity.getCapacity())
                .enrolledCount(activity.getEnrolledCount())
                .status(activity.getStatus())
                .organizer(activity.getOrganizer())
                .contactPhone(activity.getContactPhone())
                .build();
    }
}


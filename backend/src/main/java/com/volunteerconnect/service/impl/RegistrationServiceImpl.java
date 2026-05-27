package com.volunteerconnect.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.volunteerconnect.common.enums.ActivityStatus;
import com.volunteerconnect.common.enums.RegistrationStatus;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.dto.request.ReviewRegistrationRequest;
import com.volunteerconnect.dto.response.RegistrationResponse;
import com.volunteerconnect.entity.Activity;
import com.volunteerconnect.entity.Registration;
import com.volunteerconnect.mapper.ActivityMapper;
import com.volunteerconnect.mapper.RegistrationMapper;
import com.volunteerconnect.service.RegistrationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class RegistrationServiceImpl implements RegistrationService {

    private final RegistrationMapper registrationMapper;
    private final ActivityMapper activityMapper;

    public RegistrationServiceImpl(RegistrationMapper registrationMapper, ActivityMapper activityMapper) {
        this.registrationMapper = registrationMapper;
        this.activityMapper = activityMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RegistrationResponse apply(Long userId, Long activityId) {
        Activity activity = getActivity(activityId);
        if (activity.getStatus() != ActivityStatus.PUBLISHED) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "活动尚未发布，无法报名");
        }
        if (activity.getEnrolledCount() >= activity.getCapacity()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "活动名额已满");
        }
        Long count = registrationMapper.selectCount(new LambdaQueryWrapper<Registration>()
                .eq(Registration::getActivityId, activityId)
                .eq(Registration::getUserId, userId)
                .ne(Registration::getStatus, RegistrationStatus.CANCELLED));
        if (count != null && count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT.getCode(), "已提交报名，请勿重复操作");
        }
        Registration registration = new Registration();
        registration.setActivityId(activityId);
        registration.setUserId(userId);
        registration.setStatus(RegistrationStatus.APPROVED);
        registration.setApprovedAt(LocalDateTime.now());
        registrationMapper.insert(registration);

        activity.setEnrolledCount(activity.getEnrolledCount() + 1);
        if (activity.getEnrolledCount() >= activity.getCapacity()) {
            activity.setStatus(ActivityStatus.FULL);
        }
        activityMapper.updateById(activity);

        return toResponse(registration);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancel(Long userId, Long registrationId) {
        Registration registration = getRegistration(registrationId);
        if (!registration.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
        if (registration.getStatus() == RegistrationStatus.APPROVED) {
            Activity activity = getActivity(registration.getActivityId());
            activity.setEnrolledCount(Math.max(0, activity.getEnrolledCount() - 1));
            if (activity.getStatus() == ActivityStatus.FULL) {
                activity.setStatus(ActivityStatus.PUBLISHED);
            }
            activityMapper.updateById(activity);
        }
        registration.setStatus(RegistrationStatus.CANCELLED);
        registrationMapper.updateById(registration);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void review(Long registrationId, Long operatorId, ReviewRegistrationRequest request) {
        Registration registration = getRegistration(registrationId);
        Activity activity = getActivity(registration.getActivityId());
        registration.setStatus(request.getStatus());
        registration.setReason(request.getReason());
        registration.setApprovedAt(LocalDateTime.now());
        registration.setApprovedBy(operatorId);
        registrationMapper.updateById(registration);

        if (request.getStatus() == RegistrationStatus.APPROVED) {
            if (activity.getEnrolledCount() >= activity.getCapacity()) {
                throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "活动名额已满");
            }
            activity.setEnrolledCount(activity.getEnrolledCount() + 1);
            activityMapper.updateById(activity);
        }
    }

    @Override
    public IPage<RegistrationResponse> listMyRegistrations(Long userId, long page, long size) {
        LambdaQueryWrapper<Registration> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Registration::getUserId, userId).orderByDesc(Registration::getCreatedAt);
        IPage<Registration> data = registrationMapper.selectPage(Page.of(page, size), wrapper);
        return data.convert(this::toResponse);
    }

    @Override
    public IPage<RegistrationResponse> listByActivity(Long activityId, long page, long size) {
        LambdaQueryWrapper<Registration> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Registration::getActivityId, activityId).orderByDesc(Registration::getCreatedAt);
        IPage<Registration> data = registrationMapper.selectPage(Page.of(page, size), wrapper);
        return data.convert(this::toResponse);
    }

    private Activity getActivity(Long activityId) {
        return Optional.ofNullable(activityMapper.selectById(activityId))
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "活动不存在"));
    }

    private Registration getRegistration(Long id) {
        return Optional.ofNullable(registrationMapper.selectById(id))
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "报名记录不存在"));
    }

    private RegistrationResponse toResponse(Registration registration) {
        return RegistrationResponse.builder()
                .id(registration.getId())
                .activityId(registration.getActivityId())
                .userId(registration.getUserId())
                .status(registration.getStatus())
                .reason(registration.getReason())
                .createdAt(registration.getCreatedAt())
                .approvedAt(registration.getApprovedAt())
                .build();
    }
}


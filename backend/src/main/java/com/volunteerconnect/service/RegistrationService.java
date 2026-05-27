package com.volunteerconnect.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.dto.request.ReviewRegistrationRequest;
import com.volunteerconnect.dto.response.RegistrationResponse;

public interface RegistrationService {

    RegistrationResponse apply(Long userId, Long activityId);

    void cancel(Long userId, Long registrationId);

    void review(Long registrationId, Long operatorId, ReviewRegistrationRequest request);

    IPage<RegistrationResponse> listMyRegistrations(Long userId, long page, long size);

    IPage<RegistrationResponse> listByActivity(Long activityId, long page, long size);
}


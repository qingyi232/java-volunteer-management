package com.volunteerconnect.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.dto.request.ActivityRequest;
import com.volunteerconnect.dto.response.ActivityResponse;

public interface ActivityService {
    ActivityResponse createActivity(Long operatorId, ActivityRequest request);

    ActivityResponse updateActivity(Long activityId, ActivityRequest request);

    ActivityResponse getActivity(Long id);

    void deleteActivity(Long id);

    IPage<ActivityResponse> pageActivities(long page, long size, String keyword, String status);
}


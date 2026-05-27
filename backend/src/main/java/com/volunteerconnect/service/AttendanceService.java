package com.volunteerconnect.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.dto.request.AttendanceRequest;
import com.volunteerconnect.dto.response.AttendanceResponse;

public interface AttendanceService {

    AttendanceResponse recordAttendance(Long operatorId, AttendanceRequest request);

    IPage<AttendanceResponse> listAttendance(Long activityId, long page, long size);
}


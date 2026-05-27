package com.volunteerconnect.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.common.enums.Role;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.common.model.ApiResponse;
import com.volunteerconnect.common.model.PageResponse;
import com.volunteerconnect.common.util.SecurityUtil;
import com.volunteerconnect.dto.request.AttendanceRequest;
import com.volunteerconnect.dto.response.AttendanceResponse;
import com.volunteerconnect.service.AttendanceService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping
    public ApiResponse<AttendanceResponse> record(@RequestBody @Valid AttendanceRequest request) {
        ensureAdmin();
        return ApiResponse.success(attendanceService.recordAttendance(SecurityUtil.getUserId(), request));
    }

    @GetMapping
    public ApiResponse<PageResponse<AttendanceResponse>> list(@RequestParam Long activityId,
                                                              @RequestParam(defaultValue = "1") long page,
                                                              @RequestParam(defaultValue = "10") long size) {
        ensureAdmin();
        IPage<AttendanceResponse> data = attendanceService.listAttendance(activityId, page, size);
        return ApiResponse.success(PageResponse.fromPage(data));
    }

    private void ensureAdmin() {
        if (!SecurityUtil.hasRole(Role.ADMIN)) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
    }
}


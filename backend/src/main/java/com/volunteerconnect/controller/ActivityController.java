package com.volunteerconnect.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.common.enums.Role;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.common.model.ApiResponse;
import com.volunteerconnect.common.model.PageResponse;
import com.volunteerconnect.common.util.SecurityUtil;
import com.volunteerconnect.dto.request.ActivityRequest;
import com.volunteerconnect.dto.response.ActivityResponse;
import com.volunteerconnect.service.ActivityService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping
    public ApiResponse<ActivityResponse> create(@RequestBody @Valid ActivityRequest request) {
        ensureAdmin();
        return ApiResponse.success(activityService.createActivity(SecurityUtil.getUserId(), request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ActivityResponse> update(@PathVariable Long id,
                                                @RequestBody @Valid ActivityRequest request) {
        ensureAdmin();
        return ApiResponse.success(activityService.updateActivity(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        ensureAdmin();
        activityService.deleteActivity(id);
        return ApiResponse.success();
    }

    @GetMapping("/{id}")
    public ApiResponse<ActivityResponse> detail(@PathVariable Long id) {
        return ApiResponse.success(activityService.getActivity(id));
    }

    @GetMapping
    public ApiResponse<PageResponse<ActivityResponse>> page(@RequestParam(defaultValue = "1") long page,
                                                            @RequestParam(defaultValue = "10") long size,
                                                            @RequestParam(required = false) String keyword,
                                                            @RequestParam(required = false) String status) {
        IPage<ActivityResponse> response = activityService.pageActivities(page, size, keyword, status);
        return ApiResponse.success(PageResponse.fromPage(response));
    }

    private void ensureAdmin() {
        if (!SecurityUtil.hasRole(Role.ADMIN)) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
    }
}


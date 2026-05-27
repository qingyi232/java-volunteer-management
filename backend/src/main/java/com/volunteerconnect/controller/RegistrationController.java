package com.volunteerconnect.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.common.enums.Role;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.common.model.ApiResponse;
import com.volunteerconnect.common.model.PageResponse;
import com.volunteerconnect.common.util.SecurityUtil;
import com.volunteerconnect.dto.request.ReviewRegistrationRequest;
import com.volunteerconnect.dto.response.RegistrationResponse;
import com.volunteerconnect.service.RegistrationService;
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
@RequestMapping("/api/registrations")
public class RegistrationController {

    private final RegistrationService registrationService;

    public RegistrationController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping
    public ApiResponse<RegistrationResponse> apply(@RequestParam Long activityId) {
        return ApiResponse.success(registrationService.apply(SecurityUtil.getUserId(), activityId));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> cancel(@PathVariable Long id) {
        registrationService.cancel(SecurityUtil.getUserId(), id);
        return ApiResponse.success();
    }

    @PutMapping("/{id}/review")
    public ApiResponse<Void> review(@PathVariable Long id,
                                    @RequestBody @Valid ReviewRegistrationRequest request) {
        ensureAdmin();
        registrationService.review(id, SecurityUtil.getUserId(), request);
        return ApiResponse.success();
    }

    @GetMapping("/me")
    public ApiResponse<PageResponse<RegistrationResponse>> myRegistrations(@RequestParam(defaultValue = "1") long page,
                                                                           @RequestParam(defaultValue = "10") long size) {
        IPage<RegistrationResponse> records = registrationService.listMyRegistrations(SecurityUtil.getUserId(), page, size);
        return ApiResponse.success(PageResponse.fromPage(records));
    }

    @GetMapping
    public ApiResponse<PageResponse<RegistrationResponse>> registrationsByActivity(@RequestParam Long activityId,
                                                                                   @RequestParam(defaultValue = "1") long page,
                                                                                   @RequestParam(defaultValue = "10") long size) {
        ensureAdmin();
        IPage<RegistrationResponse> records = registrationService.listByActivity(activityId, page, size);
        return ApiResponse.success(PageResponse.fromPage(records));
    }

    private void ensureAdmin() {
        if (!SecurityUtil.hasRole(Role.ADMIN)) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
    }
}


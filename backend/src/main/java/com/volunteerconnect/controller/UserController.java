package com.volunteerconnect.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.common.enums.Role;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.common.model.ApiResponse;
import com.volunteerconnect.common.model.PageResponse;
import com.volunteerconnect.common.util.SecurityUtil;
import com.volunteerconnect.dto.request.UpdatePasswordRequest;
import com.volunteerconnect.dto.request.UpdateProfileRequest;
import com.volunteerconnect.dto.response.UserProfileResponse;
import com.volunteerconnect.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ApiResponse<UserProfileResponse> me() {
        return ApiResponse.success(userService.getProfile(SecurityUtil.getUserId()));
    }

    @PutMapping("/me")
    public ApiResponse<Void> updateProfile(@RequestBody @Valid UpdateProfileRequest request) {
        userService.updateProfile(SecurityUtil.getUserId(), request);
        return ApiResponse.success();
    }

    @PutMapping("/me/password")
    public ApiResponse<Void> updatePassword(@RequestBody @Valid UpdatePasswordRequest request) {
        userService.updatePassword(SecurityUtil.getUserId(), request);
        return ApiResponse.success();
    }

    @GetMapping
    public ApiResponse<PageResponse<UserProfileResponse>> pageUsers(@RequestParam(defaultValue = "1") long page,
                                                                    @RequestParam(defaultValue = "10") long size,
                                                                    @RequestParam(required = false) String keyword,
                                                                    @RequestParam(required = false) String role) {
        ensureAdmin();
        IPage<UserProfileResponse> userPage = userService.pageUsers(page, size, keyword, role);
        return ApiResponse.success(PageResponse.fromPage(userPage));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<Void> changeStatus(@PathVariable Long id, @RequestParam Integer status) {
        ensureAdmin();
        userService.updateStatus(id, status);
        return ApiResponse.success();
    }

    private void ensureAdmin() {
        if (!SecurityUtil.hasRole(Role.ADMIN)) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
    }
}


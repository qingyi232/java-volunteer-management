package com.volunteerconnect.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.dto.request.UpdatePasswordRequest;
import com.volunteerconnect.dto.request.UpdateProfileRequest;
import com.volunteerconnect.dto.response.UserProfileResponse;
import com.volunteerconnect.entity.User;

public interface UserService {
    UserProfileResponse getProfile(Long userId);

    void updateProfile(Long userId, UpdateProfileRequest request);

    void updatePassword(Long userId, UpdatePasswordRequest request);

    IPage<UserProfileResponse> pageUsers(long page, long size, String keyword, String role);

    void updateStatus(Long userId, Integer status);

    User getById(Long userId);
}


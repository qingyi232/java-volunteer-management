package com.volunteerconnect.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.volunteerconnect.common.enums.Role;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.dto.request.UpdatePasswordRequest;
import com.volunteerconnect.dto.request.UpdateProfileRequest;
import com.volunteerconnect.dto.response.UserProfileResponse;
import com.volunteerconnect.entity.User;
import com.volunteerconnect.mapper.UserMapper;
import com.volunteerconnect.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserMapper userMapper, PasswordEncoder passwordEncoder) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserProfileResponse getProfile(Long userId) {
        User user = getById(userId);
        return toProfile(user);
    }

    @Override
    public void updateProfile(Long userId, UpdateProfileRequest request) {
        User user = getById(userId);
        user.setRealName(request.getRealName());
        user.setGender(request.getGender());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        user.setAvatar(request.getAvatar());
        userMapper.updateById(user);
    }

    @Override
    public void updatePassword(Long userId, UpdatePasswordRequest request) {
        User user = getById(userId);
        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "旧密码不正确");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userMapper.updateById(user);
    }

    @Override
    public IPage<UserProfileResponse> pageUsers(long page, long size, String keyword, String role) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isBlank()) {
            wrapper.and(w -> w.like(User::getUsername, keyword)
                    .or()
                    .like(User::getRealName, keyword)
                    .or()
                    .like(User::getPhone, keyword));
        }
        if (role != null && !role.isBlank()) {
            try {
                wrapper.eq(User::getRole, Role.valueOf(role));
            } catch (IllegalArgumentException ignored) {
            }
        }
        IPage<User> userPage = userMapper.selectPage(Page.of(page, size), wrapper);
        return userPage.convert(this::toProfile);
    }

    @Override
    public void updateStatus(Long userId, Integer status) {
        User user = getById(userId);
        user.setStatus(status);
        userMapper.updateById(user);
    }

    @Override
    public User getById(Long userId) {
        return Optional.ofNullable(userMapper.selectById(userId))
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "用户不存在"));
    }

    private UserProfileResponse toProfile(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .realName(user.getRealName())
                .gender(user.getGender())
                .phone(user.getPhone())
                .email(user.getEmail())
                .idCard(user.getIdCard())
                .avatar(user.getAvatar())
                .role(user.getRole())
                .status(user.getStatus())
                .totalHours(user.getTotalHours())
                .createdAt(user.getCreatedAt())
                .build();
    }
}


package com.volunteerconnect.service;

import com.volunteerconnect.dto.request.LoginRequest;
import com.volunteerconnect.dto.request.RegisterRequest;
import com.volunteerconnect.dto.response.AuthResponse;

public interface AuthService {
    void register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}


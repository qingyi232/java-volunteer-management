package com.volunteerconnect.service;

import com.volunteerconnect.dto.response.StatisticsResponse;

import java.util.List;

public interface StatisticsService {

    List<StatisticsResponse> topVolunteers(int limit);

    StatisticsResponse userSummary(Long userId);
}


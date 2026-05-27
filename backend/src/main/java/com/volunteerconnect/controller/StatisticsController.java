package com.volunteerconnect.controller;

import com.volunteerconnect.common.model.ApiResponse;
import com.volunteerconnect.common.util.SecurityUtil;
import com.volunteerconnect.dto.response.StatisticsResponse;
import com.volunteerconnect.service.StatisticsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {

    private final StatisticsService statisticsService;

    public StatisticsController(StatisticsService statisticsService) {
        this.statisticsService = statisticsService;
    }

    @GetMapping("/top-volunteers")
    public ApiResponse<List<StatisticsResponse>> topVolunteers(@RequestParam(defaultValue = "5") int limit) {
        return ApiResponse.success(statisticsService.topVolunteers(limit));
    }

    @GetMapping("/me")
    public ApiResponse<StatisticsResponse> myStats() {
        return ApiResponse.success(statisticsService.userSummary(SecurityUtil.getUserId()));
    }
}


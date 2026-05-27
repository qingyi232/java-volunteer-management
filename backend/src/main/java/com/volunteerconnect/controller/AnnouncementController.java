package com.volunteerconnect.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.common.enums.Role;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.common.model.ApiResponse;
import com.volunteerconnect.common.model.PageResponse;
import com.volunteerconnect.common.util.SecurityUtil;
import com.volunteerconnect.dto.request.AnnouncementRequest;
import com.volunteerconnect.dto.response.AnnouncementResponse;
import com.volunteerconnect.service.AnnouncementService;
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
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    @PostMapping
    public ApiResponse<AnnouncementResponse> create(@RequestBody @Valid AnnouncementRequest request) {
        ensureAdmin();
        return ApiResponse.success(announcementService.publish(SecurityUtil.getUserId(), request));
    }

    @PutMapping("/{id}")
    public ApiResponse<AnnouncementResponse> update(@PathVariable Long id,
                                                    @RequestBody @Valid AnnouncementRequest request) {
        ensureAdmin();
        return ApiResponse.success(announcementService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        ensureAdmin();
        announcementService.delete(id);
        return ApiResponse.success();
    }

    @GetMapping
    public ApiResponse<PageResponse<AnnouncementResponse>> page(@RequestParam(defaultValue = "1") long page,
                                                                @RequestParam(defaultValue = "10") long size,
                                                                @RequestParam(required = false) Boolean pinned) {
        IPage<AnnouncementResponse> data = announcementService.page(page, size, pinned);
        return ApiResponse.success(PageResponse.fromPage(data));
    }

    private void ensureAdmin() {
        if (!SecurityUtil.hasRole(Role.ADMIN)) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
    }
}


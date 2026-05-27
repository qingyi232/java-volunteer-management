package com.volunteerconnect.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.volunteerconnect.dto.request.AnnouncementRequest;
import com.volunteerconnect.dto.response.AnnouncementResponse;

public interface AnnouncementService {

    AnnouncementResponse publish(Long operatorId, AnnouncementRequest request);

    AnnouncementResponse update(Long id, AnnouncementRequest request);

    void delete(Long id);

    IPage<AnnouncementResponse> page(long page, long size, Boolean pinned);
}
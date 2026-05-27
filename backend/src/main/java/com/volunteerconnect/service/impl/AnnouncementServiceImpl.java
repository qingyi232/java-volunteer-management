package com.volunteerconnect.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.volunteerconnect.common.exception.BusinessException;
import com.volunteerconnect.common.exception.ErrorCode;
import com.volunteerconnect.dto.request.AnnouncementRequest;
import com.volunteerconnect.dto.response.AnnouncementResponse;
import com.volunteerconnect.entity.Announcement;
import com.volunteerconnect.mapper.AnnouncementMapper;
import com.volunteerconnect.service.AnnouncementService;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AnnouncementServiceImpl implements AnnouncementService {

    private final AnnouncementMapper announcementMapper;

    public AnnouncementServiceImpl(AnnouncementMapper announcementMapper) {
        this.announcementMapper = announcementMapper;
    }

    @Override
    public AnnouncementResponse publish(Long operatorId, AnnouncementRequest request) {
        Announcement announcement = new Announcement();
        announcement.setTitle(request.getTitle());
        announcement.setContent(request.getContent());
        announcement.setPinned(Boolean.TRUE.equals(request.getPinned()) ? 1 : 0);
        announcement.setCreatedBy(operatorId);
        announcementMapper.insert(announcement);
        return toResponse(announcement);
    }

    @Override
    public AnnouncementResponse update(Long id, AnnouncementRequest request) {
        Announcement announcement = getAnnouncement(id);
        announcement.setTitle(request.getTitle());
        announcement.setContent(request.getContent());
        announcement.setPinned(Boolean.TRUE.equals(request.getPinned()) ? 1 : 0);
        announcementMapper.updateById(announcement);
        return toResponse(announcement);
    }

    @Override
    public void delete(Long id) {
        getAnnouncement(id);
        announcementMapper.deleteById(id);
    }

    @Override
    public IPage<AnnouncementResponse> page(long page, long size, Boolean pinned) {
        LambdaQueryWrapper<Announcement> wrapper = new LambdaQueryWrapper<>();
        if (pinned != null) {
            wrapper.eq(Announcement::getPinned, pinned ? 1 : 0);
        }
        wrapper.orderByDesc(Announcement::getPinned).orderByDesc(Announcement::getCreatedAt);
        IPage<Announcement> data = announcementMapper.selectPage(Page.of(page, size), wrapper);
        return data.convert(this::toResponse);
    }

    private Announcement getAnnouncement(Long id) {
        return Optional.ofNullable(announcementMapper.selectById(id))
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND.getCode(), "公告不存在"));
    }

    private AnnouncementResponse toResponse(Announcement announcement) {
        return AnnouncementResponse.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .content(announcement.getContent())
                .pinned(announcement.getPinned() != null && announcement.getPinned() == 1)
                .createdBy(announcement.getCreatedBy())
                .createdAt(announcement.getCreatedAt())
                .build();
    }
}


package com.volunteerconnect.common.model;

import com.baomidou.mybatisplus.core.metadata.IPage;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.Collections;
import java.util.List;

@Data
@AllArgsConstructor
public class PageResponse<T> {

    private long total;
    private long page;
    private long size;
    private List<T> records;

    public static <T> PageResponse<T> empty() {
        return new PageResponse<>(0, 1, 10, Collections.emptyList());
    }

    public static <T> PageResponse<T> fromPage(IPage<T> page) {
        return new PageResponse<>(page.getTotal(), page.getCurrent(), page.getSize(), page.getRecords());
    }
}


package com.volunteerconnect.common.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ErrorCode {
    UNAUTHORIZED(401, "未登录或令牌无效"),
    FORBIDDEN(403, "无权限执行该操作"),
    NOT_FOUND(404, "资源不存在"),
    BAD_REQUEST(400, "请求参数错误"),
    CONFLICT(409, "数据冲突"),
    SERVER_ERROR(500, "服务器内部错误");

    private final int code;
    private final String message;
}


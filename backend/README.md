# Volunteer Service Backend

Spring Boot + MyBatis-Plus 后端，用于支撑“志愿服务活动管理系统”的业务逻辑，涵盖用户管理、活动发布、报名审核、签到统计以及公告通知等核心模块。

## 1. 技术栈

- JDK 17 / Spring Boot 3.3
- Spring Security + JWT 无状态鉴权
- MyBatis-Plus + MySQL 8.0
- Lombok / MapStruct

## 2. 目录结构

```
backend/
├── pom.xml
├── README.md
├── src
│   ├── main
│   │   ├── java/com/volunteerconnect
│   │   │   ├── VolunteerServiceApplication.java
│   │   │   ├── common (统一返回、异常、JWT等)
│   │   │   ├── config (Security、MyBatis、CORS)
│   │   │   ├── controller
│   │   │   ├── dto
│   │   │   ├── entity
│   │   │   ├── mapper
│   │   │   └── service
│   │   └── resources
│   │       ├── application.yml
│   │       └── application-dev.yml
└── ...
```

## 3. 快速开始

1. 创建数据库并导入 `database/volunteer_connect.sql`
2. 修改 `application-dev.yml` 中的数据库账号
3. 在 `backend/` 目录执行：
   ```bash
   mvn clean package
   java -jar target/volunteer-service-1.0.0.jar
   ```
4. 默认端口 `http://localhost:8080`

## 4. 主要接口

- `POST /api/auth/register` 用户注册
- `POST /api/auth/login` 登录获取 JWT
- `GET /api/users/me` / `PUT /api/users/me` 个人资料
- `GET /api/activities` 活动列表
- `POST /api/registrations` 报名活动
- `POST /api/attendance` 签到记录（管理员）
- `GET /api/announcements` 公告列表

详情可通过 Swagger / Apifox 或 `README` 描述对接。

## 5. 与前端对接

前端只需在 Axios 中将 `baseURL` 指向 `http://localhost:8080` 并在请求头附加 `Authorization: Bearer <token>` 即可完成与 React/Vite 客户端的数据交互。



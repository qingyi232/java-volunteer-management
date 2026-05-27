export enum Role {
  ADMIN = 'ADMIN',
  VOLUNTEER = 'VOLUNTEER',
}

export enum ActivityStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  FULL = 'FULL',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED',
}

export interface UserProfile {
  id: number;
  username: string;
  realName: string;
  email?: string;
  phone?: string;
  avatar?: string;
  role: Role;
  gender?: string;
  idCard?: string;
  totalHours: number;
  createdAt?: string;
  status: number;
}

export type User = UserProfile;

export interface Activity {
  id: number;
  title: string;
  coverImage?: string;
  description: string;
  location: string;
  startTime: string;
  endTime: string;
  capacity: number;
  enrolledCount: number;
  status: ActivityStatus;
  organizer?: string;
  contactPhone?: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  pinned: boolean;
  createdAt: string;
}

export interface Registration {
  id: number;
  activityId: number;
  userId: number;
  userName?: string;
  userPhone?: string;
  status: string;
  reason?: string;
  createdAt?: string;
  approvedAt?: string;
}

export interface StatisticsSummary {
  totalHours: number;
  activityCount?: number;
}

export interface VolunteerRanking {
  userId: number;
  username?: string;
  realName: string;
  totalHours: number;
  activityCount?: number;
}

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LEAVE = 'LEAVE',
}

export interface Attendance {
  id: number;
  registrationId: number;
  activityId: number;
  userId: number;
  userName?: string;
  status: AttendanceStatus;
  signTime?: string;
  hours?: number;
  remark?: string;
  createdAt?: string;
}

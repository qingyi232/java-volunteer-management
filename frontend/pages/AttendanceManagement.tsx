import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Search,
  UserCheck,
  Clock,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { Activity, Registration, Attendance, AttendanceStatus } from '../types';
import { listActivities } from '../api/activity';
import { listRegistrationsByActivity } from '../api/registration';
import { recordAttendance, listAttendance } from '../api/attendance';
import { listUsers } from '../api/user';

const AttendanceManagement: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [signHours, setSignHours] = useState<Record<number, number>>({});
  const [signRemarks, setSignRemarks] = useState<Record<number, string>>({});

  useEffect(() => {
    fetchActivities();
  }, []);

  useEffect(() => {
    if (selectedActivity) {
      fetchRegistrationsAndAttendances();
    }
  }, [selectedActivity]);

  const fetchActivities = async () => {
    try {
      const res = await listActivities(1, 100);
      setActivities(res.records || []);
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const fetchRegistrationsAndAttendances = async () => {
    if (!selectedActivity) return;
    setLoading(true);
    try {
      const [regRes, attRes] = await Promise.all([
        listRegistrationsByActivity(selectedActivity.id, 1, 200),
        listAttendance(selectedActivity.id, 1, 200),
      ]);

      const regs = regRes.records || [];
      const atts = attRes.records || [];

      // 获取用户信息并合并
      const userIds = Array.from(new Set(regs.map(r => r.userId)));
      if (userIds.length > 0) {
        const usersRes = await listUsers(1, 1000);
        const usersMap = new Map(usersRes.records.map(u => [u.id, u]));

        regs.forEach(reg => {
          const user = usersMap.get(reg.userId);
          if (user) {
            reg.userName = user.realName || user.username;
            reg.userPhone = user.phone;
          }
        });
      }

      setRegistrations(regs);
      setAttendances(atts);

      // 初始化签到时长（根据活动时长）
      const hours = calcActivityHours(selectedActivity);
      const initialHours: Record<number, number> = {};
      regs.forEach(reg => {
        initialHours[reg.id] = hours;
      });
      setSignHours(initialHours);
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const calcActivityHours = (activity: Activity) => {
    const start = new Date(activity.startTime).getTime();
    const end = new Date(activity.endTime).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 2;
    const diff = (end - start) / (1000 * 60 * 60);
    return Math.max(1, Math.round(diff));
  };

  const handleSignAttendance = async (registration: Registration, status: AttendanceStatus) => {
    if (submitting) return;

    const hours = signHours[registration.id] || calcActivityHours(selectedActivity!);
    const remark = signRemarks[registration.id] || '';

    if (!window.confirm(`确定要为 ${registration.userName || '该志愿者'} 记录签到吗？\n状态：${status}\n时长：${hours}小时`)) {
      return;
    }

    setSubmitting(true);
    try {
      await recordAttendance({
        registrationId: registration.id,
        activityId: registration.activityId,
        userId: registration.userId,
        status,
        hours: status === AttendanceStatus.PRESENT ? hours : 0,
        remark: remark || undefined,
      });
      alert('签到记录成功！');
      await fetchRegistrationsAndAttendances();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const getAttendanceByRegistration = (registrationId: number) => {
    return attendances.find(att => att.registrationId === registrationId);
  };

  const filteredRegistrations = registrations.filter(reg => {
    const term = searchTerm.toLowerCase();
    return !term ||
      (reg.userName?.toLowerCase().includes(term)) ||
      (reg.userPhone?.includes(term));
  });

  const formatDate = (value?: string) => {
    if (!value) return '未设置';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  };

  const statusConfig = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return { color: 'bg-green-100 text-green-700 border-green-200', label: '已签到', icon: CheckCircle };
      case AttendanceStatus.ABSENT:
        return { color: 'bg-red-100 text-red-700 border-red-200', label: '缺席', icon: XCircle };
      case AttendanceStatus.LEAVE:
        return { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: '请假', icon: AlertCircle };
      default:
        return { color: 'bg-slate-100 text-slate-700 border-slate-200', label: '未知', icon: AlertCircle };
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
            <ClipboardCheck size={36} className="mr-3 text-brand-600" />
            活动签到管理
          </h1>
          <p className="text-slate-500 mt-2">为活动的报名志愿者记录签到情况和服务时长</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 左侧：活动选择 */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
              <Calendar size={20} className="mr-2 text-brand-500" />
              选择活动
            </h2>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {activities.map((activity) => (
                <button
                  key={activity.id}
                  onClick={() => setSelectedActivity(activity)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                    selectedActivity?.id === activity.id
                      ? 'bg-brand-50 border-brand-500 shadow-lg shadow-brand-200'
                      : 'bg-slate-50 border-slate-100 hover:border-brand-200 hover:shadow-md'
                  }`}
                >
                  <h3 className="font-bold text-slate-900 mb-1 line-clamp-1">{activity.title}</h3>
                  <p className="text-xs text-slate-500 mb-2">{formatDate(activity.startTime)}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">报名人数</span>
                    <span className="font-bold text-brand-600">{activity.enrolledCount}/{activity.capacity}</span>
                  </div>
                </button>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  暂无活动
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 右侧：签到列表 */}
        <div className="lg:col-span-2">
          {selectedActivity ? (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{selectedActivity.title}</h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {formatDate(selectedActivity.startTime)} - {formatDate(selectedActivity.endTime)}
                    </p>
                  </div>
                  <div className="bg-brand-50 px-4 py-2 rounded-xl border border-brand-100">
                    <span className="text-xs font-bold text-brand-700 uppercase tracking-wider">
                      已签到 {attendances.length}/{registrations.length}
                    </span>
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder="搜索志愿者姓名或手机号..."
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div className="p-12 text-center text-slate-500">
                  <div className="inline-block w-8 h-8 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-sm font-medium">加载中...</p>
                </div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <UserCheck size={48} className="mx-auto mb-4 text-slate-300" />
                  <p className="font-medium">暂无报名人员</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredRegistrations.map((registration) => {
                    const attendance = getAttendanceByRegistration(registration.id);
                    const hasSigned = !!attendance;

                    return (
                      <div key={registration.id} className="p-6 hover:bg-slate-50/50 transition-colors">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center flex-1">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-200 mr-4">
                              {(registration.userName || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-1">
                                <h3 className="font-bold text-slate-900">{registration.userName || '未知志愿者'}</h3>
                                {hasSigned && (
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusConfig(attendance.status).color}`}>
                                    {React.createElement(statusConfig(attendance.status).icon, { size: 12, className: 'mr-1' })}
                                    {statusConfig(attendance.status).label}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center text-sm text-slate-500 gap-4">
                                <span>{registration.userPhone || '未填写手机号'}</span>
                                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded">报名状态：{{ PENDING: '待审核', APPROVED: '已通过', REJECTED: '已拒绝', CANCELLED: '已取消' }[registration.status] || registration.status}</span>
                              </div>
                              {hasSigned && (
                                <div className="mt-2 text-xs text-slate-500 flex items-center gap-4">
                                  <span className="flex items-center">
                                    <Clock size={12} className="mr-1" />
                                    服务时长：<span className="font-bold text-brand-600 ml-1">{attendance.hours || 0}h</span>
                                  </span>
                                  <span>签到时间：{formatDate(attendance.signTime)}</span>
                                  {attendance.remark && <span className="text-slate-400">备注：{attendance.remark}</span>}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            {!hasSigned ? (
                              <>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={signHours[registration.id] || calcActivityHours(selectedActivity)}
                                    onChange={(e) => setSignHours({ ...signHours, [registration.id]: parseFloat(e.target.value) || 0 })}
                                    className="w-20 px-3 py-2 border border-slate-200 rounded-lg text-sm font-bold text-center focus:ring-2 focus:ring-brand-500 outline-none"
                                  />
                                  <span className="text-xs text-slate-500 font-medium">小时</span>
                                </div>
                                <input
                                  type="text"
                                  placeholder="备注（可选）"
                                  value={signRemarks[registration.id] || ''}
                                  onChange={(e) => setSignRemarks({ ...signRemarks, [registration.id]: e.target.value })}
                                  className="px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleSignAttendance(registration, AttendanceStatus.PRESENT)}
                                    disabled={submitting || registration.status !== 'APPROVED'}
                                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-green-200 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                  >
                                    <CheckCircle size={16} className="mr-1" />
                                    签到
                                  </button>
                                  <button
                                    onClick={() => handleSignAttendance(registration, AttendanceStatus.ABSENT)}
                                    disabled={submitting || registration.status !== 'APPROVED'}
                                    className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-sm font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <XCircle size={16} />
                                  </button>
                                </div>
                              </>
                            ) : (
                              <div className="text-center py-2 px-4 bg-slate-50 rounded-xl border border-slate-100">
                                <p className="text-xs text-slate-500 font-medium">已完成签到</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-12 text-center">
              <Calendar size={64} className="mx-auto mb-4 text-slate-300" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">请选择一个活动</h3>
              <p className="text-slate-500">从左侧列表中选择一个活动来查看和管理签到情况</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceManagement;

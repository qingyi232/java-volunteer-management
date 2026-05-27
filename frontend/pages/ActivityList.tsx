import React, { useMemo, useState } from 'react';
import { Activity, ActivityStatus, Registration, Role } from '../types';
import { MapPin, Calendar, Users, Clock, Search, Plus, ArrowRight, XCircle, Edit2, Trash2, Save } from 'lucide-react';
import { createActivity, updateActivity, deleteActivity, ActivityRequest } from '../api/activity';

interface ActivityListProps {
  activities: Activity[];
  registrations: Registration[];
  userRole: Role;
  onJoin: (id: number) => Promise<void> | void;
  onCancel: (registrationId: number) => Promise<void> | void;
  onRefresh: () => Promise<void> | void;
}

const formatDate = (value?: string) => {
  if (!value) return '未设置';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const formatDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  // 格式化为 YYYY-MM-DDTHH:mm 用于 input[type="datetime-local"]
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const calcHours = (activity: Activity) => {
  const start = new Date(activity.startTime).getTime();
  const end = new Date(activity.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 2;
  const diff = (end - start) / (1000 * 60 * 60);
  return Math.max(1, Math.round(diff));
};

const statusConfig = (status: ActivityStatus) => {
  switch (status) {
    case ActivityStatus.PUBLISHED:
      return { color: 'bg-blue-100 text-blue-700 border-blue-200', label: '开放报名', dot: 'bg-blue-500' };
    case ActivityStatus.FULL:
      return { color: 'bg-purple-100 text-purple-700 border-purple-200', label: '名额已满', dot: 'bg-purple-500' };
    case ActivityStatus.FINISHED:
      return { color: 'bg-slate-100 text-slate-700 border-slate-200', label: '已结束', dot: 'bg-slate-400' };
    case ActivityStatus.CANCELLED:
      return { color: 'bg-red-100 text-red-700 border-red-200', label: '已取消', dot: 'bg-red-500' };
    default:
      return { color: 'bg-slate-100 text-slate-700 border-slate-200', label: '草稿', dot: 'bg-slate-400' };
  }
};

const ActivityList: React.FC<ActivityListProps> = ({ activities, registrations, userRole, onJoin, onCancel, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<ActivityStatus | 'ALL'>('ALL');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [formData, setFormData] = useState<ActivityRequest>({
    title: '',
    description: '',
    location: '',
    startTime: '',
    endTime: '',
    capacity: 50,
    organizer: '',
    contactPhone: '',
    coverImage: '',
  });

  const registrationMap = useMemo(() => {
    const map = new Map<number, Registration>();
    registrations.forEach((reg) => map.set(reg.activityId, reg));
    return map;
  }, [registrations]);

  const filteredActivities = useMemo(
    () =>
      activities.filter((activity) => {
        const term = searchTerm.trim().toLowerCase();
        const matchesSearch =
          !term ||
          activity.title.toLowerCase().includes(term) ||
          activity.location.toLowerCase().includes(term) ||
          (activity.description || '').toLowerCase().includes(term);
        const matchesFilter = filter === 'ALL' || activity.status === filter;
        return matchesSearch && matchesFilter;
      }),
    [activities, searchTerm, filter]
  );

  const handleJoin = async (activityId: number) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onJoin(activityId);
      setSelectedActivity(null);
      await onRefresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEditor = (activity?: Activity) => {
    if (activity) {
      setEditingActivity(activity);
      setFormData({
        title: activity.title,
        description: activity.description,
        location: activity.location,
        startTime: activity.startTime,
        endTime: activity.endTime,
        capacity: activity.capacity,
        organizer: activity.organizer || '',
        contactPhone: activity.contactPhone || '',
        coverImage: activity.coverImage || '',
      });
    } else {
      setEditingActivity(null);
      setFormData({
        title: '',
        description: '',
        location: '',
        startTime: '',
        endTime: '',
        capacity: 50,
        organizer: '',
        contactPhone: '',
        coverImage: '',
      });
    }
    setShowEditor(true);
  };

  const handleSaveActivity = async () => {
    if (!formData.title || !formData.description || !formData.location || !formData.startTime || !formData.endTime) {
      alert('请填写所有必填项！');
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    try {
      if (editingActivity) {
        await updateActivity(editingActivity.id, formData);
        alert('活动更新成功！');
      } else {
        await createActivity(formData);
        alert('活动创建成功！');
      }
      setShowEditor(false);
      await onRefresh();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteActivity = async (activity: Activity) => {
    if (!window.confirm(`确定要删除活动「${activity.title}」吗？此操作不可恢复！`)) {
      return;
    }

    setSubmitting(true);
    try {
      await deleteActivity(activity.id);
      alert('活动删除成功！');
      setSelectedActivity(null);
      await onRefresh();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (registrationId: number) => {
    if (!window.confirm('确定要取消报名吗？')) return;
    if (submitting) return;
    setSubmitting(true);
    try {
      await onCancel(registrationId);
      setSelectedActivity(null);
    } finally {
      setSubmitting(false);
    }
  };

  const renderVolunteerActions = (activity: Activity) => {
    const registration = registrationMap.get(activity.id);
    const isFull = activity.enrolledCount >= activity.capacity;
    const isFinished =
      activity.status === ActivityStatus.FINISHED || activity.status === ActivityStatus.CANCELLED;

    if (registration) {
      const statusTextMap: Record<string, string> = {
        PENDING: '待审核',
        APPROVED: '已通过',
        REJECTED: '已拒绝',
        CANCELLED: '已取消',
      };
      const canCancel = registration.status === 'APPROVED' || registration.status === 'PENDING';
      return (
        <div className="space-y-3">
          <div className="bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-xl text-center font-bold">
            报名状态：{statusTextMap[registration.status] || registration.status}
          </div>
          {canCancel && (
            <button
              onClick={() => handleCancel(registration.id)}
              disabled={submitting}
              className="w-full py-3 rounded-xl font-bold text-sm bg-red-50 border-2 border-red-200 text-red-600 hover:bg-red-100 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center"
            >
              <XCircle size={16} className="mr-2" />
              {submitting ? '取消中...' : '取消报名'}
            </button>
          )}
        </div>
      );
    }

    return (
      <button
        onClick={() => handleJoin(activity.id)}
        disabled={isFull || isFinished || submitting || activity.status !== ActivityStatus.PUBLISHED}
        className={`w-full py-4 rounded-xl font-bold text-lg shadow-xl transition-all active:scale-95 flex items-center justify-center
          ${
            isFull || isFinished || activity.status !== ActivityStatus.PUBLISHED
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 text-white shadow-brand-200'
          }`}
      >
        {isFinished
          ? '活动已结束'
          : isFull
          ? '名额已满'
          : activity.status !== ActivityStatus.PUBLISHED
          ? '暂未开放'
          : submitting
          ? '提交中...'
          : (
            <>
              立即报名 <ArrowRight size={20} className="ml-2" />
            </>
          )}
      </button>
    );
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">志愿活动大厅</h1>
          <p className="text-slate-500 mt-2 font-medium">
            {userRole === Role.ADMIN ? '管理和发布志愿活动' : '所有数据均来自后端真实接口'}
          </p>
        </div>
        {userRole === Role.ADMIN && (
          <button
            onClick={() => handleOpenEditor()}
            className="flex items-center bg-brand-600 text-white px-6 py-3 rounded-xl hover:bg-brand-700 transition-all hover:shadow-lg hover:-translate-y-1 shadow-brand-200 font-bold"
          >
            <Plus size={20} className="mr-2" /> 发布新活动
          </button>
        )}
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-2 sticky top-24 z-30 backdrop-blur-md bg-white/80">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="搜索活动名称、地点或描述..."
            className="w-full pl-12 pr-4 py-3 border-none rounded-xl bg-transparent focus:ring-2 focus:ring-brand-500 outline-none text-slate-700 placeholder-slate-400 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="h-12 w-px bg-slate-200 hidden md:block mx-2 self-center"></div>
        <div className="flex items-center space-x-2 overflow-x-auto p-1 md:p-0 no-scrollbar">
          {(['ALL', ...Object.values(ActivityStatus)] as const).map((status) => {
            const config =
              status === 'ALL'
                ? { label: '全部活动' }
                : statusConfig(status as ActivityStatus);
            return (
              <button
                key={status}
                onClick={() => setFilter(status as any)}
                className={`px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                  filter === status
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-200'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {config.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredActivities.map((activity) => {
          const config = statusConfig(activity.status);
          return (
            <div
              key={activity.id}
              onClick={() => setSelectedActivity(activity)}
              className="group bg-white rounded-3xl border border-slate-100 overflow-hidden hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 cursor-pointer flex flex-col h-full hover:-translate-y-2"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={
                    activity.coverImage ||
                    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80'
                  }
                  alt={activity.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90" />
                <div className={`absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-bold border backdrop-blur-md shadow-sm flex items-center ${config.color}`}>
                  <span className={`w-2 h-2 rounded-full mr-1.5 ${config.dot}`}></span>
                  {config.label}
                </div>
                <div className="absolute bottom-5 left-5 right-5">
                  <h3 className="text-xl font-bold text-white line-clamp-2 text-shadow-sm mb-2 group-hover:text-brand-200 transition-colors">
                    {activity.title}
                  </h3>
                  <div className="flex items-center text-slate-300 text-xs font-medium">
                    <MapPin size={12} className="mr-1" /> {activity.location}
                  </div>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="space-y-4 mb-6 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
                      <Calendar size={16} className="mr-2 text-brand-500" />
                      <span className="font-bold">{formatDate(activity.startTime)}</span>
                    </div>
                    <div className="text-sm font-bold text-brand-600">+{calcHours(activity)} 小时</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold text-slate-500 uppercase tracking-wider flex items-center">
                        <Users size={12} className="mr-1" /> 报名进度
                      </span>
                      <span className="font-bold text-slate-900">
                        {activity.enrolledCount}/{activity.capacity}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-brand-400 to-brand-600 h-full rounded-full transition-all duration-1000"
                        style={{ width: `${(activity.enrolledCount / activity.capacity) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <button className="w-full py-3 rounded-xl bg-slate-50 text-slate-600 font-bold hover:bg-brand-600 hover:text-white transition-all flex items-center justify-center group-hover:shadow-lg group-hover:shadow-brand-200">
                    查看详情 <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredActivities.length === 0 && (
        <div className="text-center py-24">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={32} className="text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">没有找到相关活动</h3>
          <p className="text-slate-500 mt-2">换个搜索词试试，或者稍后再来看</p>
        </div>
      )}

      {/* 活动详情对话框 */}
      {selectedActivity && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedActivity(null)}></div>
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-slide-up relative z-10 no-scrollbar">
            <button
              onClick={() => setSelectedActivity(null)}
              className="absolute top-6 right-6 z-20 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white p-2 rounded-full transition-colors"
            >
              <XCircle size={28} />
            </button>

            <div className="relative h-80 md:h-96">
              <img
                src={
                  selectedActivity.coverImage ||
                  'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80'
                }
                className="w-full h-full object-cover"
                alt="Cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 text-white">
                <div className="flex items-center space-x-3 mb-4">
                  <span className="px-3 py-1 rounded-lg text-xs font-bold flex items-center bg-white text-slate-900">
                    {statusConfig(selectedActivity.status).label}
                  </span>
                </div>
                <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">{selectedActivity.title}</h2>
                <div className="flex items-center space-x-6 text-sm md:text-base font-medium text-slate-200">
                  <span className="flex items-center">
                    <MapPin size={18} className="mr-2 text-brand-400" /> {selectedActivity.location}
                  </span>
                  <span className="flex items-center">
                    <Calendar size={18} className="mr-2 text-brand-400" /> {formatDate(selectedActivity.startTime)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-8 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">活动详情</h3>
                  <p className="text-slate-600 leading-loose text-lg text-justify">{selectedActivity.description}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-4 flex items-center">
                    <Users size={18} className="mr-2" /> 招募情况
                  </h4>
                  <div className="flex items-end space-x-2 mb-2">
                    <span className="text-4xl font-black text-brand-600">{selectedActivity.enrolledCount}</span>
                    <span className="text-slate-400 font-medium mb-1">/ {selectedActivity.capacity} 名</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-brand-500 h-full rounded-full"
                      style={{ width: `${(selectedActivity.enrolledCount / selectedActivity.capacity) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 sticky top-8">
                  <div className="mb-6 pb-6 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">主办方</p>
                    <p className="font-bold text-slate-800 text-lg">{selectedActivity.organizer || '待定'}</p>
                  </div>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">志愿时长（估算）</p>
                      <p className="font-black text-2xl text-slate-800">+{calcHours(selectedActivity)}h</p>
                    </div>
                    <div className="w-12 h-12 bg-brand-50 rounded-full flex items-center justify-center text-brand-600">
                      <Clock size={24} />
                    </div>
                  </div>
                  {userRole === Role.VOLUNTEER ? (
                    renderVolunteerActions(selectedActivity)
                  ) : (
                    <div className="space-y-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedActivity(null);
                          handleOpenEditor(selectedActivity);
                        }}
                        className="w-full border-2 border-brand-500 text-brand-600 py-3 rounded-xl font-bold hover:bg-brand-50 transition-colors flex items-center justify-center"
                      >
                        <Edit2 size={18} className="mr-2" />
                        编辑活动
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteActivity(selectedActivity);
                        }}
                        disabled={submitting}
                        className="w-full bg-red-50 border-2 border-red-200 text-red-600 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors flex items-center justify-center disabled:opacity-50"
                      >
                        <Trash2 size={18} className="mr-2" />
                        {submitting ? '删除中...' : '删除活动'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 活动编辑对话框 */}
      {showEditor && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm animate-fade-in" onClick={() => !submitting && setShowEditor(false)}></div>
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slide-up relative z-10 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                {editingActivity ? '编辑活动' : '发布新活动'}
              </h2>
              <button
                onClick={() => !submitting && setShowEditor(false)}
                className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <XCircle size={28} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">活动标题 *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="输入活动标题"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">活动描述 *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all resize-none"
                    placeholder="详细描述活动内容、要求、注意事项等"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">活动地点 *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="活动举办地点"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">招募人数 *</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">开始时间 *</label>
                  <input
                    type="datetime-local"
                    value={formatDateTime(formData.startTime)}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">结束时间 *</label>
                  <input
                    type="datetime-local"
                    value={formatDateTime(formData.endTime)}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">主办方</label>
                  <input
                    type="text"
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="组织或部门名称"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">联系电话</label>
                  <input
                    type="tel"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="联系人电话"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">封面图片URL</label>
                  <input
                    type="url"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t border-slate-100">
                <button
                  onClick={() => !submitting && setShowEditor(false)}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveActivity}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-200 transition-all active:scale-95 flex items-center justify-center disabled:opacity-50"
                >
                  <Save size={20} className="mr-2" />
                  {submitting ? '保存中...' : editingActivity ? '保存修改' : '发布活动'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityList;

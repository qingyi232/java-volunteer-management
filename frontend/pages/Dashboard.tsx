import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  Trophy,
  ArrowUpRight,
  Users,
  CheckCircle,
  Bell,
  Search,
  ArrowRight,
  Star,
  Plus,
  Heart,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Activity,
  ActivityStatus,
  Announcement,
  Role,
  StatisticsSummary,
  User,
  VolunteerRanking,
} from '../types';

interface DashboardProps {
  user: User;
  activities: Activity[];
  announcements: Announcement[];
  stats: StatisticsSummary | null;
  topVolunteers: VolunteerRanking[];
  adminMetrics?: { totalUsers: number };
}

const COLORS = ['#22c55e', '#3b82f6', '#f97316', '#8b5cf6', '#ec4899'];

const formatDate = (value?: string) => {
  if (!value) return '未设置';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const calcHours = (activity: Activity) => {
  const start = new Date(activity.startTime).getTime();
  const end = new Date(activity.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 2;
  const diff = (end - start) / (1000 * 60 * 60);
  return Math.max(1, Math.round(diff));
};

const Dashboard: React.FC<DashboardProps> = ({
  user,
  activities,
  announcements,
  stats,
  topVolunteers,
  adminMetrics,
}) => {
  const displayName = user.realName || user.username;

  const volunteerActivityCount =
    stats?.activityCount ??
    topVolunteers.find((item) => item.userId === user.id)?.activityCount ??
    0;

  const volunteerView = (
    <div className="space-y-12 animate-fade-in">
      <div className="relative rounded-3xl overflow-hidden shadow-2xl min-h-[450px] flex items-center group">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=2070&q=80"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            alt="Volunteer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-transparent"></div>
        </div>
        <div className="relative z-10 p-8 md:p-16 max-w-3xl">
          <span className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-4 py-1.5 rounded-full text-sm font-bold mb-6 inline-block shadow-lg animate-slide-up">
            👋 欢迎回来, {displayName}
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-6 text-shadow-sm">
            爱心汇聚力量 <br /> <span className="text-brand-400">志愿点亮生活</span>
          </h1>
          <p className="text-lg text-slate-200 mb-8 max-w-lg leading-relaxed">
            您已累计奉献{' '}
            <span className="text-white font-bold text-2xl mx-1">{user.totalHours}</span>
            小时，每一次行动都在让世界变得更美好。
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/activities"
              className="px-8 py-4 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold shadow-lg shadow-brand-900/30 transition-all hover:-translate-y-1 active:scale-95 flex items-center"
            >
              <Search size={20} className="mr-2" /> 寻找活动
            </Link>
            <Link
              to="/profile"
              className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/30 text-white rounded-xl font-bold hover:bg-white/20 transition-all flex items-center"
            >
              <Trophy size={20} className="mr-2" /> 查看证书
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 -mt-20 relative z-20 px-4 md:px-0">
        <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center">
          <div className="p-4 bg-brand-50 rounded-xl text-brand-600 mr-5">
            <Clock size={32} />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              累计服务时长
            </p>
            <p className="text-3xl font-black text-slate-800">
              {user.totalHours} <span className="text-sm font-normal text-slate-400">小时</span>
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center">
          <div className="p-4 bg-blue-50 rounded-xl text-blue-600 mr-5">
            <Calendar size={32} />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              已参与活动
            </p>
            <p className="text-3xl font-black text-slate-800">
              {volunteerActivityCount}{' '}
              <span className="text-sm font-normal text-slate-400">次</span>
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center">
          <div className="p-4 bg-orange-50 rounded-xl text-orange-600 mr-5">
            <Trophy size={32} />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">累计活动</p>
            <p className="text-3xl font-black text-slate-800">
              {activities.length}{' '}
              <span className="text-sm font-normal text-slate-400">个可报名</span>
            </p>
          </div>
        </div>
      </div>

      {announcements.length > 0 && (
        <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 flex items-center overflow-hidden">
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-xl font-bold text-sm flex items-center mr-4 flex-shrink-0">
            <Bell size={16} className="mr-2" /> 最新公告
          </div>
          <div className="flex-1 overflow-hidden relative h-8">
            <div className="animate-marquee whitespace-nowrap absolute top-1/2 -translate-y-1/2 text-slate-700 font-medium">
              {announcements.map((ann) => (
                <span
                  key={ann.id}
                  className="mr-12 inline-flex items-center group cursor-pointer hover:text-brand-600 transition-colors"
                >
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full mr-2 group-hover:bg-brand-500"></span>
                  <span className="mr-2 text-slate-400 text-xs border border-slate-200 px-1 rounded">
                    {formatDate(ann.createdAt)}
                  </span>
                  {ann.title}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center">
            <Star className="text-yellow-400 mr-2 fill-yellow-400" /> 推荐活动
          </h2>
          <Link
            to="/activities"
            className="text-brand-600 font-medium hover:text-brand-800 flex items-center bg-brand-50 px-4 py-2 rounded-full transition-colors"
          >
            查看全部 <ArrowRight size={16} className="ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {activities.slice(0, 3).map((activity) => (
            <div
              key={activity.id}
              className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-2 group h-full flex flex-col"
            >
              <div className="h-56 overflow-hidden relative">
                <img
                  src={
                    activity.coverImage ||
                    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80'
                  }
                  alt={activity.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                  {{ DRAFT: '草稿', PUBLISHED: '开放报名', FULL: '名额已满', FINISHED: '已结束', CANCELLED: '已取消' }[activity.status] || activity.status}
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-bold text-white text-lg line-clamp-1 text-shadow">{activity.title}</h3>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-center text-sm text-slate-500 mb-4">
                  <span className="flex items-center">
                    <Calendar size={16} className="mr-2 text-brand-500" /> {formatDate(activity.startTime)}
                  </span>
                  <span className="text-brand-600 font-bold bg-brand-50 px-2 py-1 rounded-lg">
                    +{calcHours(activity)} 小时
                  </span>
                </div>
                <p className="text-slate-500 text-sm line-clamp-2 mb-4 flex-1">{activity.description}</p>
                <Link
                  to="/activities"
                  className="w-full block text-center bg-slate-50 hover:bg-brand-600 hover:text-white text-slate-600 font-bold py-3 rounded-xl transition-colors"
                >
                  了解详情
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const [chartCount, setChartCount] = useState(7);

  const chartData = useMemo(
    () =>
      activities.slice(0, chartCount).map((activity) => ({
        name: activity.title.length > 6 ? activity.title.slice(0, 6) + '…' : activity.title,
        hours: calcHours(activity),
        users: activity.enrolledCount,
      })),
    [activities, chartCount]
  );

  const statusLabelMap: Record<string, string> = {
    DRAFT: '草稿',
    PUBLISHED: '开放报名',
    FULL: '名额已满',
    FINISHED: '已结束',
    CANCELLED: '已取消',
  };

  const pieData = useMemo(() => {
    const groups: Record<string, number> = {};
    activities.forEach((activity) => {
      const label = statusLabelMap[activity.status] || activity.status;
      groups[label] = (groups[label] || 0) + 1;
    });
    return Object.entries(groups).map(([name, value]) => ({ name, value }));
  }, [activities]);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    trend,
  }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    trend?: string;
  }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${color} text-white`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
            <ArrowUpRight size={12} className="mr-1" /> {trend}
          </span>
        )}
      </div>
      <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
      <p className="text-3xl font-extrabold text-slate-900 mt-1">{value}</p>
    </div>
  );

  if (user.role === Role.ADMIN) {
    const totalHours = topVolunteers.reduce((sum, item) => sum + (item.totalHours || 0), 0);
    const publishedActivities = activities.filter((item) => item.status === ActivityStatus.PUBLISHED).length;
    const finishedActivities = activities.filter((item) => item.status === ActivityStatus.FINISHED).length;
    const completionRate = activities.length ? Math.round((finishedActivities / activities.length) * 100) : 0;

    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">管理控制台</h1>
            <p className="text-slate-500 mt-1">欢迎回来，管理员。以下是今日的数据统计。</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => {
                const headers = ['用户名', '真实姓名', '累计时长(h)', '参与活动数'];
                const rows = topVolunteers.map((v) => [v.username || v.realName, v.realName, v.totalHours, v.activityCount ?? 0]);
                const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `志愿者统计报表_${new Date().toLocaleDateString()}.csv`;
                link.click();
              }}
              className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-50 shadow-sm transition-colors"
            >
              导出报表
            </button>
            <Link
              to="/admin/users"
              className="bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-700 shadow-lg shadow-brand-200 transition-colors flex items-center"
            >
              <Plus size={16} className="mr-2" /> 新增用户
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="总服务时长"
            value={`${totalHours} h`}
            icon={Clock}
            color="bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg shadow-blue-200"
          />
          <StatCard
            title="注册志愿者"
            value={adminMetrics?.totalUsers || 0}
            icon={Users}
            color="bg-gradient-to-br from-brand-400 to-brand-600 shadow-lg shadow-brand-200"
          />
          <StatCard
            title="发布中的活动"
            value={publishedActivities}
            icon={Trophy}
            color="bg-gradient-to-br from-purple-400 to-purple-600 shadow-lg shadow-purple-200"
          />
          <StatCard
            title="活动完成率"
            value={`${completionRate}%`}
            icon={CheckCircle}
            color="bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg shadow-orange-200"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-lg font-bold text-slate-800">近期活动概览</h2>
              <select
                value={chartCount}
                onChange={(e) => setChartCount(Number(e.target.value))}
                className="bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 font-medium py-1 px-3 outline-none"
              >
                <option value={7}>最近 7 个活动</option>
                <option value={5}>最近 5 个活动</option>
                <option value={10}>最近 10 个活动</option>
              </select>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Bar dataKey="hours" name="活动时长" fill="#22c55e" radius={[6, 6, 0, 0]} barSize={30} />
                  <Bar dataKey="users" name="报名人数" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-64">
              <h2 className="text-lg font-bold text-slate-800 mb-4">活动状态分布</h2>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="40%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800">系统公告</h2>
                <Link to="/admin/announcements" className="text-brand-600 hover:bg-brand-50 p-1 rounded-lg transition-colors">
                  <Plus size={18} />
                </Link>
              </div>
              <div className="space-y-4 flex-1 overflow-y-auto pr-2 max-h-80">
                {announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-4 rounded-2xl border bg-slate-50 border-slate-100 transition-all hover:shadow-md cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        公告
                      </span>
                      <span className="text-xs text-slate-400">{formatDate(ann.createdAt)}</span>
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mt-2 line-clamp-1">{ann.title}</h3>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return volunteerView;
};

export default Dashboard;


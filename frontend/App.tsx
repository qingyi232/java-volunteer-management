import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserPlus, ArrowRight, Heart, Shield, Activity as ActivityIcon } from 'lucide-react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ActivityList from './pages/ActivityList';
import Profile from './pages/Profile';
import AdminUsers from './pages/AdminUsers';
import AttendanceManagement from './pages/AttendanceManagement';
import AnnouncementManagement from './pages/AnnouncementManagement';
import { Activity, Announcement, Registration, Role, StatisticsSummary, User, VolunteerRanking } from './types';
import { login, register } from './api/auth';
import { getProfile, listUsers } from './api/user';
import { listActivities } from './api/activity';
import { listAnnouncements } from './api/announcement';
import { listMyRegistrations, applyRegistration, cancelRegistration } from './api/registration';
import { getMyStatistics, getTopVolunteers } from './api/statistics';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [stats, setStats] = useState<StatisticsSummary | null>(null);
  const [topVolunteers, setTopVolunteers] = useState<VolunteerRanking[]>([]);
  const [adminMetrics, setAdminMetrics] = useState<{ totalUsers: number }>({ totalUsers: 0 });
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    realName: '',
    phone: '',
    email: '',
    idCard: '',
    password: '',
  });
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const hasToken = () => !!localStorage.getItem('token');

  useEffect(() => {
    if (hasToken()) {
      bootstrap();
    } else {
      setLoading(false);
    }
  }, []);

  const bootstrap = async () => {
    try {
      setLoading(true);
      const profile = await getProfile();
      setCurrentUser(profile);
      await Promise.all([
        refreshActivities(),
        refreshAnnouncements(),
        refreshRegistrations(),
        refreshStats(),
        refreshTopVolunteers(),
        maybeFetchAdminMetrics(profile.role),
      ]);
    } catch (error) {
      setGlobalError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const refreshActivities = async () => {
    const res = await listActivities(1, 100);
    setActivities(res.records || []);
  };

  const refreshAnnouncements = async () => {
    const res = await listAnnouncements(1, 20);
    setAnnouncements(res.records || []);
  };

  const refreshRegistrations = async () => {
    if (!hasToken()) return;
    const res = await listMyRegistrations(1, 200);
    setRegistrations(res.records || []);
  };

  const refreshStats = async () => {
    if (!hasToken()) return;
    try {
      const res = await getMyStatistics();
      setStats(res || null);
    } catch {
      setStats(null);
    }
  };

  const refreshTopVolunteers = async () => {
    if (!hasToken()) return;
    try {
      const res = await getTopVolunteers(100);
      setTopVolunteers(res || []);
    } catch {
      setTopVolunteers([]);
    }
  };

  const maybeFetchAdminMetrics = async (role: Role) => {
    if (role !== Role.ADMIN) return;
    const userPage = await listUsers(1, 1);
    setAdminMetrics({ totalUsers: userPage.total });
  };

  const handleLogin = async () => {
    try {
      setAuthSubmitting(true);
      setAuthError(null);
      const result = await login({
        username: loginForm.username.trim(),
        password: loginForm.password,
      });
      localStorage.setItem('token', result.token);
      await bootstrap();
    } catch (error) {
      setAuthError((error as Error).message);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegister = async () => {
    try {
      setAuthSubmitting(true);
      setAuthError(null);
      await register({
        username: registerForm.username.trim(),
        password: registerForm.password,
        realName: registerForm.realName.trim(),
        phone: registerForm.phone.trim() || undefined,
        email: registerForm.email.trim() || undefined,
        idCard: registerForm.idCard.trim() || undefined,
        gender: 'UNKNOWN',
      });
      alert('注册成功，请登录');
      setAuthMode('login');
      setLoginForm({
        username: registerForm.username,
        password: registerForm.password,
      });
    } catch (error) {
      setAuthError((error as Error).message);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleJoinActivity = async (activityId: number) => {
    try {
      await applyRegistration(activityId);
      await Promise.all([refreshActivities(), refreshRegistrations()]);
      alert('报名成功！');
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleCancelRegistration = async (registrationId: number) => {
    try {
      await cancelRegistration(registrationId);
      await Promise.all([refreshActivities(), refreshRegistrations()]);
      alert('已取消报名');
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setActivities([]);
    setAnnouncements([]);
    setRegistrations([]);
    setStats(null);
    setTopVolunteers([]);
    setAdminMetrics({ totalUsers: 0 });
    setAuthMode('login');
  };

  const renderAuthScreen = () => (
    <div className="min-h-screen bg-white flex overflow-hidden">
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative items-center justify-center overflow-hidden group">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=2074&q=80"
            className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000"
            alt="Volunteer Background"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900/80 via-brand-900/60 to-slate-900/90"></div>
        </div>
        <div className="relative z-10 p-16 text-white max-w-2xl">
          <div className="w-20 h-20 bg-brand-500 rounded-2xl flex items-center justify-center mb-10 shadow-2xl shadow-brand-900/50 animate-slide-up">
            <Heart size={40} className="text-white" fill="currentColor" />
          </div>
          <h1 className="text-6xl font-bold mb-6 leading-tight tracking-tight animate-slide-up">
            连接爱心 <br /> 传递温暖
          </h1>
          <p className="text-xl text-slate-200 mb-12 leading-relaxed animate-slide-up">
            加入我们的志愿服务平台，与数千名志愿者一起，为社区、环境和社会贡献一份力量。
          </p>
          <div className="flex items-center space-x-10 text-base font-bold text-slate-300 animate-slide-up">
            <div className="flex items-center"><Shield size={24} className="mr-3 text-brand-400" /> 安全认证</div>
            <div className="flex items-center"><UserPlus size={24} className="mr-3 text-brand-400" /> 快速加入</div>
            <div className="flex items-center"><ActivityIcon size={24} className="mr-3 text-brand-400" /> 实时记录</div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 md:p-16 lg:p-24 bg-white overflow-y-auto">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-10">
            <h2 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">
              {authMode === 'login' ? '欢迎回来' : '创建账号'}
            </h2>
            <p className="text-slate-500 text-lg">
              {authMode === 'login' ? '请输入您的用户名和密码' : '填写以下信息完成注册'}
            </p>
          </div>

          {authError && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 text-red-600 text-sm font-bold border border-red-100">
              {authError}
            </div>
          )}

          {authMode === 'login' ? (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">用户名</label>
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all bg-slate-50 focus:bg-white font-bold text-slate-800"
                  placeholder="请输入用户名"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">密码</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all bg-slate-50 focus:bg-white font-bold text-slate-800"
                  placeholder="请输入密码"
                />
              </div>
              <button
                onClick={handleLogin}
                disabled={authSubmitting}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-5 rounded-2xl shadow-xl shadow-brand-200 transition-all hover:shadow-brand-300 active:scale-95 flex items-center justify-center text-lg mt-4 group disabled:opacity-60"
              >
                {authSubmitting ? '登录中...' : <>登录系统 <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" /></>}
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">用户名</label>
                <input
                  type="text"
                  value={registerForm.username}
                  onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                  className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 font-bold"
                  placeholder="用于登录的用户名"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">真实姓名</label>
                  <input
                    type="text"
                    value={registerForm.realName}
                    onChange={(e) => setRegisterForm({ ...registerForm, realName: e.target.value })}
                    className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 font-bold"
                    placeholder="姓名"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">手机号</label>
                  <input
                    type="tel"
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                    className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 font-bold"
                    placeholder="11位手机号"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">电子邮箱</label>
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 font-bold"
                  placeholder="用于接收通知"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">身份证号</label>
                <input
                  type="text"
                  value={registerForm.idCard}
                  onChange={(e) => setRegisterForm({ ...registerForm, idCard: e.target.value })}
                  className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 font-bold"
                  placeholder="用于身份核验"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">设置密码</label>
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 font-bold"
                  placeholder="••••••••"
                />
              </div>
              <button
                onClick={handleRegister}
                disabled={authSubmitting}
                className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center mt-4 text-lg disabled:opacity-60"
              >
                {authSubmitting ? '提交中...' : '完成注册'}
              </button>
            </div>
          )}

          <div className="mt-10 text-center">
            {authMode === 'login' ? (
              <p className="text-slate-600 font-medium">
                还没有账号？{' '}
                <button onClick={() => setAuthMode('register')} className="text-brand-600 font-bold hover:underline">
                  立即注册
                </button>
              </p>
            ) : (
              <p className="text-slate-600 font-medium">
                已有账号？{' '}
                <button onClick={() => setAuthMode('login')} className="text-brand-600 font-bold hover:underline">
                  直接登录
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="relative mb-4">
          <div className="w-20 h-20 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Heart size={24} className="text-brand-600 animate-pulse" fill="currentColor" />
          </div>
        </div>
        <p className="text-slate-400 font-bold tracking-widest text-xs uppercase animate-pulse">
          Volunteer Connect Loading
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return renderAuthScreen();
  }

  return (
    <HashRouter>
      <Layout currentUser={currentUser} onLogout={handleLogout}>
        {globalError && (
          <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm font-bold p-4">
            {globalError}
          </div>
        )}
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <Dashboard
                user={currentUser}
                activities={activities}
                announcements={announcements}
                stats={stats}
                topVolunteers={topVolunteers}
                adminMetrics={adminMetrics}
              />
            }
          />
          <Route
            path="/activities"
            element={
              <ActivityList
                activities={activities}
                registrations={registrations}
                userRole={currentUser.role}
                onJoin={handleJoinActivity}
                onCancel={handleCancelRegistration}
                onRefresh={async () => {
                  await Promise.all([refreshActivities(), refreshRegistrations()]);
                }}
              />
            }
          />
          <Route path="/profile" element={<Profile user={currentUser} onRefresh={bootstrap} />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/attendance" element={<AttendanceManagement />} />
          <Route path="/admin/announcements" element={<AnnouncementManagement />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;


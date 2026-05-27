import React, { useState, useEffect } from 'react';
import { User, Role, StatisticsSummary } from '../types';
import {
  UserCircle,
  Mail,
  Phone,
  CreditCard,
  Award,
  Download,
  Shield,
  Edit2,
  Check,
  Camera,
  Lock,
} from 'lucide-react';
import { updateProfile, updatePassword } from '../api/user';
import { getMyStatistics } from '../api/statistics';

interface ProfileProps {
  user: User;
  onRefresh: () => Promise<void> | void;
}

const formatDate = (value?: string) => {
  if (!value) return '---';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const Profile: React.FC<ProfileProps> = ({ user, onRefresh }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    realName: user.realName,
    email: user.email || '',
    phone: user.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [myStats, setMyStats] = useState<StatisticsSummary | null>(null);

  useEffect(() => {
    getMyStatistics()
      .then((res) => setMyStats(res))
      .catch(() => setMyStats(null));
  }, []);

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await updateProfile({
        realName: formData.realName,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
      });
      await onRefresh();
      setIsEditing(false);
      alert('资料更新成功');
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!passwordForm.oldPassword || !passwordForm.newPassword) {
      alert('请输入完整的密码信息');
      return;
    }
    setPasswordSubmitting(true);
    try {
      await updatePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ oldPassword: '', newPassword: '' });
      alert('密码更新成功');
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setPasswordSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="relative bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden mb-8 group">
        <div className="h-60 bg-gradient-to-r from-slate-800 to-slate-900 relative">
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=2070&q=80"
            className="w-full h-full object-cover opacity-40"
            alt="Cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        </div>
        <div className="px-8 md:px-12 pb-8">
          <div className="flex flex-col md:flex-row items-center md:items-end -mt-20 relative z-10">
            <div className="relative">
              <div className="w-40 h-40 rounded-full border-[6px] border-white shadow-xl overflow-hidden bg-white">
                <img
                  src={
                    user.avatar ||
                    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
                  }
                  className="w-full h-full object-cover"
                  alt="Avatar"
                />
              </div>
              <button className="absolute bottom-2 right-2 bg-slate-900 text-white p-2.5 rounded-full shadow-lg hover:bg-brand-600 transition-colors border-2 border-white">
                <Camera size={16} />
              </button>
            </div>
            <div className="mt-6 md:mt-0 md:ml-8 text-center md:text-left flex-1 pb-2">
              <h1 className="text-3xl font-extrabold text-slate-900 mb-1">{user.realName || user.username}</h1>
              <div className="flex flex-col md:flex-row items-center md:items-start text-slate-500 space-y-2 md:space-y-0 md:space-x-6">
                <span className="flex items-center text-sm font-medium">
                  <Mail size={16} className="mr-1 text-brand-500" /> {user.email || '暂无邮箱'}
                </span>
                <span className="bg-brand-50 text-brand-700 px-3 py-0.5 rounded-full text-xs font-bold border border-brand-100 flex items-center">
                  <Shield size={12} className="mr-1" />
                  {user.role === Role.ADMIN ? '系统管理员' : '已认证志愿者'}
                </span>
              </div>
            </div>
            <div className="mt-6 md:mt-0 flex space-x-3">
              {isEditing ? (
                <button
                  onClick={handleSave}
                  disabled={submitting}
                  className="flex items-center bg-brand-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-200 transition-all active:scale-95 disabled:opacity-60"
                >
                  <Check size={18} className="mr-2" /> {submitting ? '保存中...' : '保存修改'}
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center bg-white border-2 border-slate-100 text-slate-700 px-6 py-3 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-200 transition-all"
                >
                  <Edit2 size={18} className="mr-2" /> 编辑资料
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-6">志愿数据统计</h3>
            <div className="space-y-4">
              <div className="bg-slate-50 p-5 rounded-2xl text-center border border-slate-100 hover:border-brand-200 transition-colors">
                <div className="text-4xl font-black text-brand-600 tracking-tight">{user.totalHours}</div>
                <div className="text-xs text-slate-400 font-bold uppercase mt-2 tracking-wider">累计时长 (小时)</div>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl text-center border border-slate-100 hover:border-blue-200 transition-colors">
                <div className="text-4xl font-black text-blue-600 tracking-tight">
                  {user.role === Role.ADMIN ? '-' : myStats?.activityCount ?? 0}
                </div>
                <div className="text-xs text-slate-400 font-bold uppercase mt-2 tracking-wider">参与活动 (次)</div>
              </div>
            </div>
          </div>

          {user.role === Role.VOLUNTEER && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-100 rounded-3xl p-8 relative overflow-hidden group hover:shadow-lg transition-all">
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-orange-200 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700"></div>
              <div className="flex items-center space-x-4 relative z-10 mb-4">
                <div className="bg-gradient-to-br from-orange-400 to-red-500 p-3 rounded-xl shadow-lg shadow-orange-200 text-white">
                  <Award size={28} />
                </div>
                <div>
                  <h3 className="font-bold text-orange-900 text-lg">金牌志愿者</h3>
                  <p className="text-xs text-orange-700 font-bold uppercase tracking-wide">荣誉认证</p>
                </div>
              </div>
              <div className="w-full bg-white/60 rounded-full h-2 mb-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-400 to-red-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(100, (user.totalHours / 100) * 100)}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-orange-800/70 font-medium text-right">
                {user.totalHours >= 100 ? '恭喜达成金牌志愿者！' : `还需 ${Math.max(0, 100 - user.totalHours)} 小时达成金牌志愿者`}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-10">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-slate-800 flex items-center">
                <UserCircle className="mr-3 text-brand-500" size={24} /> 基本信息管理
              </h3>
              <span className="text-xs text-slate-400 font-medium bg-slate-50 px-2 py-1 rounded">
                加入时间: {formatDate(user.createdAt)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 group">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 group-focus-within:text-brand-600">
                  真实姓名
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-700 focus-within:ring-2 focus-within:ring-brand-500 focus-within:bg-white focus-within:border-transparent transition-all">
                  <UserCircle size={20} className="mr-3 text-slate-400 group-focus-within:text-brand-500" />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.realName}
                    onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                    className="bg-transparent outline-none w-full font-bold disabled:text-slate-500"
                  />
                </div>
              </div>
              <div className="space-y-2 group">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 group-focus-within:text-brand-600">
                  电子邮箱
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-700 focus-within:ring-2 focus-within:ring-brand-500 focus-within:bg-white focus-within:border-transparent transition-all">
                  <Mail size={20} className="mr-3 text-slate-400 group-focus-within:text-brand-500" />
                  <input
                    type="email"
                    disabled={!isEditing}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-transparent outline-none w-full font-bold disabled:text-slate-500"
                  />
                </div>
              </div>
              <div className="space-y-2 group">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 group-focus-within:text-brand-600">
                  手机号码
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-700 focus-within:ring-2 focus-within:ring-brand-500 focus-within:bg-white focus-within:border-transparent transition-all">
                  <Phone size={20} className="mr-3 text-slate-400 group-focus-within:text-brand-500" />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="bg-transparent outline-none w-full font-bold disabled:text-slate-500"
                  />
                </div>
              </div>
              <div className="space-y-2 group">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                  身份证号
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-700">
                  <CreditCard size={20} className="mr-3 text-slate-400" />
                  <input
                    type="text"
                    disabled
                    value={user.idCard || '已加密存储'}
                    className="bg-transparent outline-none w-full font-bold disabled:text-slate-500"
                  />
                </div>
              </div>
              <div className="md:col-span-2 pt-6 border-t border-slate-100 mt-2 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <input
                    type="password"
                    placeholder="旧密码"
                    value={passwordForm.oldPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                    className="w-full md:w-auto px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                  <input
                    type="password"
                    placeholder="新密码（至少6位）"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full md:w-auto px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <button
                  onClick={handlePasswordUpdate}
                  disabled={passwordSubmitting}
                  className="text-slate-500 hover:text-brand-600 text-sm flex items-center font-bold transition-colors bg-slate-50 hover:bg-brand-50 px-4 py-2 rounded-lg disabled:opacity-60"
                >
                  <Lock size={16} className="mr-2" /> {passwordSubmitting ? '更新中...' : '修改登录密码'}
                </button>
              </div>
            </div>
          </div>

          {user.role === Role.VOLUNTEER && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-10">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                <Award className="mr-3 text-brand-500" size={24} /> 我的荣誉证书
              </h3>
              <div className="relative bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-8 hover:shadow-xl hover:border-brand-200 transition-all group overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-bl-full opacity-50 -mr-10 -mt-10 z-0"></div>
                <div className="flex items-center space-x-6 relative z-10 w-full">
                  <div className="w-20 h-20 bg-slate-50 rounded-xl shadow-inner border border-slate-100 flex items-center justify-center flex-shrink-0">
                    <Award size={40} className="text-brand-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-slate-900 mb-1">志愿服务荣誉证书</h4>
                    <p className="text-sm text-slate-500 mb-3">由系统根据真实服务时长生成</p>
                    <div className="flex items-center text-xs text-slate-400 font-mono bg-slate-50 inline-block px-2 py-1 rounded">
                      NO. {user.id.toString().padStart(6, '0')}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const name = user.realName || user.username;
                    const certNo = `NO.${user.id.toString().padStart(6, '0')}`;
                    const dateStr = new Date().toLocaleDateString();
                    const htmlContent = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>志愿服务荣誉证书</title>
<style>
@page{size:A4 landscape;margin:0}
body{margin:0;font-family:"SimSun","Microsoft YaHei",serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f5f1eb}
.cert{width:800px;padding:60px 80px;background:#fffef8;border:3px double #8B7355;box-shadow:0 0 0 12px #fffef8,0 0 0 15px #8B7355;text-align:center;position:relative}
.cert::before{content:"";position:absolute;top:20px;left:20px;right:20px;bottom:20px;border:1px solid #C4A96A;pointer-events:none}
h1{font-size:36px;color:#8B4513;letter-spacing:16px;margin-bottom:8px;font-weight:bold}
.sub{font-size:14px;color:#999;letter-spacing:4px;margin-bottom:40px}
.line{width:60px;height:2px;background:#C4A96A;margin:20px auto}
.body-text{font-size:18px;line-height:2.2;color:#333;text-align:left;margin:30px auto;max-width:580px}
.body-text .highlight{color:#8B4513;font-weight:bold;font-size:22px;border-bottom:2px solid #C4A96A;padding-bottom:2px}
.info{display:flex;justify-content:space-between;margin-top:50px;font-size:14px;color:#666}
.seal{color:#C41E3A;font-size:14px;font-weight:bold;margin-top:40px;letter-spacing:2px}
</style></head><body>
<div class="cert">
<h1>荣 誉 证 书</h1>
<div class="sub">CERTIFICATE OF HONOR</div>
<div class="line"></div>
<div class="body-text">
  <p>兹证明 <span class="highlight">${name}</span> 同志积极参与志愿服务活动，累计服务时长达 <span class="highlight">${user.totalHours}</span> 小时，表现优异，特发此证，以资鼓励。</p>
</div>
<div class="line"></div>
<div class="info">
  <span>证书编号：${certNo}</span>
  <span>颁发日期：${dateStr}</span>
</div>
<div class="seal">安徽三联学院 志愿服务活动管理系统</div>
</div></body></html>`;
                    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `志愿服务证书_${name}.html`;
                    link.click();
                  }}
                  className="relative z-10 flex items-center px-6 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-200 transition-all active:scale-95 whitespace-nowrap"
                >
                  <Download size={18} className="mr-2" /> 下载证书
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;


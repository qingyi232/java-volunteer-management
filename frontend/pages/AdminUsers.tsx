import React, { useEffect, useState } from 'react';
import { Search, Plus, Shield, User as UserIcon, Filter, XCircle, Save } from 'lucide-react';
import { Role, User } from '../types';
import { listUsers, updateUserStatus } from '../api/user';
import { register } from '../api/auth';

const PAGE_SIZE = 10;

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [roleFilter, setRoleFilter] = useState<'ALL' | Role>('ALL');
  const [addForm, setAddForm] = useState({
    username: '',
    password: '',
    realName: '',
    phone: '',
    email: '',
    idCard: '',
    role: 'VOLUNTEER' as string,
  });

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const roleParam = roleFilter === 'ALL' ? '' : roleFilter;
      const res = await listUsers(page, PAGE_SIZE, searchTerm, roleParam);
      setUsers(res.records || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, searchTerm, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleToggleStatus = async (user: User) => {
    const nextStatus = user.status === 1 ? 0 : 1;
    if (!window.confirm(`确定要${nextStatus === 1 ? '启用' : '禁用'}该用户吗？`)) return;
    try {
      await updateUserStatus(user.id, nextStatus);
      fetchUsers();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleAddUser = async () => {
    if (!addForm.username || !addForm.password || !addForm.realName) {
      alert('请填写用户名、密码和真实姓名！');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      await register({
        username: addForm.username.trim(),
        password: addForm.password,
        realName: addForm.realName.trim(),
        phone: addForm.phone.trim() || undefined,
        email: addForm.email.trim() || undefined,
        idCard: addForm.idCard.trim() || undefined,
        gender: 'UNKNOWN',
        role: addForm.role,
      });
      alert('用户创建成功！');
      setShowAddUser(false);
      setAddForm({ username: '', password: '', realName: '', phone: '', email: '', idCard: '', role: 'VOLUNTEER' });
      fetchUsers();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">用户管理</h1>
          <p className="text-slate-500 mt-2">管理系统中的所有管理员和志愿者账号信息</p>
        </div>
        <button
          onClick={() => setShowAddUser(true)}
          className="bg-brand-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all flex items-center"
        >
          <Plus size={20} className="mr-2" /> 新增用户
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="搜索姓名、邮箱或手机号..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none"
              value={searchTerm}
              onChange={(e) => {
                setPage(1);
                setSearchTerm(e.target.value);
              }}
            />
          </div>
          <div className="flex space-x-2">
            {(['ALL', Role.ADMIN, Role.VOLUNTEER] as const).map((r) => (
              <button
                key={r}
                onClick={() => { setRoleFilter(r); setPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center ${
                  roleFilter === r
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-200'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {r === 'ALL' ? (
                  <><Filter size={16} className="mr-2" /> 全部</>
                ) : r === Role.ADMIN ? (
                  <><Shield size={16} className="mr-2" /> 管理员</>
                ) : (
                  <><UserIcon size={16} className="mr-2" /> 志愿者</>
                )}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 text-red-600 bg-red-50 border-b border-red-100 text-sm font-bold">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">用户信息</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">角色权限</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">联系方式</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">志愿时长</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">注册时间</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-6 text-center text-slate-500 text-sm">
                    数据加载中...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-6 text-center text-slate-500 text-sm">
                    暂无用户
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center">
                        <img
                          src={
                            user.avatar ||
                            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=60'
                          }
                          alt=""
                          className="w-10 h-10 rounded-full border border-slate-200 object-cover"
                        />
                        <div className="ml-4">
                          <div className="font-bold text-slate-900">{user.realName || user.username}</div>
                          <div className="text-xs text-slate-400">{user.idCard || '未实名'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          user.role === Role.ADMIN
                            ? 'bg-purple-50 text-purple-700 border-purple-100'
                            : 'bg-brand-50 text-brand-700 border-brand-100'
                        }`}
                      >
                        {user.role === Role.ADMIN ? <Shield size={12} className="mr-1" /> : <UserIcon size={12} className="mr-1" />}
                        {user.role === Role.ADMIN ? '管理员' : '志愿者'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm text-slate-700">{user.email || '未填写'}</div>
                      <div className="text-xs text-slate-400">{user.phone || '--'}</div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="font-bold text-slate-800">{user.totalHours} h</span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm text-slate-500">{formatDate(user.createdAt)}</div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold ${
                          user.status === 1
                            ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100'
                            : 'bg-green-50 text-green-600 border border-green-100 hover:bg-green-100'
                        }`}
                      >
                        {user.status === 1 ? '禁用' : '启用'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-between items-center">
          <span className="text-sm text-slate-500">
            共 {total} 个用户，当前第 {page}/{totalPages} 页
          </span>
          <div className="flex space-x-2">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500 disabled:opacity-50"
            >
              上一页
            </button>
            <button
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500 disabled:opacity-50"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      {showAddUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm animate-fade-in" onClick={() => !submitting && setShowAddUser(false)}></div>
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up relative z-10 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-900">新增用户</h2>
              <button
                onClick={() => !submitting && setShowAddUser(false)}
                className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <XCircle size={28} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">用户名 *</label>
                  <input
                    type="text"
                    value={addForm.username}
                    onChange={(e) => setAddForm({ ...addForm, username: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="登录用户名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">密码 *</label>
                  <input
                    type="password"
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="初始密码"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">真实姓名 *</label>
                  <input
                    type="text"
                    value={addForm.realName}
                    onChange={(e) => setAddForm({ ...addForm, realName: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="姓名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">手机号</label>
                  <input
                    type="tel"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="11位手机号"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">电子邮箱</label>
                  <input
                    type="email"
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="用于通知"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">身份证号</label>
                  <input
                    type="text"
                    value={addForm.idCard}
                    onChange={(e) => setAddForm({ ...addForm, idCard: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="用于实名认证"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">用户角色 *</label>
                  <select
                    value={addForm.role}
                    onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all bg-white"
                  >
                    <option value="VOLUNTEER">志愿者</option>
                    <option value="ADMIN">管理员</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t border-slate-100">
                <button
                  onClick={() => !submitting && setShowAddUser(false)}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  onClick={handleAddUser}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-200 transition-all active:scale-95 flex items-center justify-center disabled:opacity-50"
                >
                  <Save size={20} className="mr-2" />
                  {submitting ? '创建中...' : '创建用户'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const formatDate = (value?: string) => {
  if (!value) return '---';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

export default AdminUsers;

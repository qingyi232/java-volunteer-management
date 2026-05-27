import React, { useState, useEffect } from 'react';
import { Bell, Plus, Edit2, Trash2, Save, XCircle, Pin, AlertCircle } from 'lucide-react';
import { Announcement } from '../types';
import {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  AnnouncementRequest,
} from '../api/announcement';

const AnnouncementManagement: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState<AnnouncementRequest>({
    title: '',
    content: '',
    pinned: false,
  });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 20;

  useEffect(() => {
    fetchAnnouncements();
  }, [page]);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await listAnnouncements(page, PAGE_SIZE);
      setAnnouncements(res.records || []);
      setTotal(res.total || 0);
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditor = (announcement?: Announcement) => {
    if (announcement) {
      setEditingAnnouncement(announcement);
      setFormData({
        title: announcement.title,
        content: announcement.content,
        pinned: announcement.pinned,
      });
    } else {
      setEditingAnnouncement(null);
      setFormData({
        title: '',
        content: '',
        pinned: false,
      });
    }
    setShowEditor(true);
  };

  const handleSaveAnnouncement = async () => {
    if (!formData.title || !formData.content) {
      alert('请填写标题和内容！');
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    try {
      if (editingAnnouncement) {
        await updateAnnouncement(editingAnnouncement.id, formData);
        alert('公告更新成功！');
      } else {
        await createAnnouncement(formData);
        alert('公告发布成功！');
      }
      setShowEditor(false);
      await fetchAnnouncements();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (announcement: Announcement) => {
    if (!window.confirm(`确定要删除公告「${announcement.title}」吗？此操作不可恢复！`)) {
      return;
    }

    setSubmitting(true);
    try {
      await deleteAnnouncement(announcement.id);
      alert('公告删除成功！');
      await fetchAnnouncements();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (value?: string) => {
    if (!value) return '---';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
            <Bell size={36} className="mr-3 text-brand-600" />
            公告管理
          </h1>
          <p className="text-slate-500 mt-2">发布和管理系统公告，向用户传达重要信息</p>
        </div>
        <button
          onClick={() => handleOpenEditor()}
          className="flex items-center bg-brand-600 text-white px-6 py-3 rounded-xl hover:bg-brand-700 transition-all hover:shadow-lg hover:-translate-y-1 shadow-brand-200 font-bold"
        >
          <Plus size={20} className="mr-2" /> 发布新公告
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">所有公告</h2>
            <span className="text-sm text-slate-500">共 {total} 条公告</span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="inline-block w-8 h-8 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-4"></div>
            <p className="text-sm font-medium">加载中...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Bell size={48} className="mx-auto mb-4 text-slate-300" />
            <h3 className="text-xl font-bold text-slate-800 mb-2">暂无公告</h3>
            <p className="text-slate-500">点击上方按钮发布第一条公告</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className="p-6 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {announcement.pinned && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                          <Pin size={12} className="mr-1" />
                          置顶
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-slate-900">{announcement.title}</h3>
                    </div>
                    <p className="text-slate-600 mb-3 leading-relaxed whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                    <div className="flex items-center text-xs text-slate-400 space-x-4">
                      <span>发布时间：{formatDate(announcement.createdAt)}</span>
                      <span>ID: {announcement.id}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleOpenEditor(announcement)}
                      className="px-4 py-2 border-2 border-brand-500 text-brand-600 rounded-xl text-sm font-bold hover:bg-brand-50 transition-colors flex items-center"
                    >
                      <Edit2 size={16} className="mr-1" />
                      编辑
                    </button>
                    <button
                      onClick={() => handleDeleteAnnouncement(announcement)}
                      disabled={submitting}
                      className="px-4 py-2 bg-red-50 border-2 border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors flex items-center disabled:opacity-50"
                    >
                      <Trash2 size={16} className="mr-1" />
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {total > PAGE_SIZE && (
          <div className="p-6 border-t border-slate-100 flex justify-between items-center">
            <span className="text-sm text-slate-500">
              共 {total} 条公告，当前第 {page}/{totalPages} 页
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                上一页
              </button>
              <button
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 公告编辑对话框 */}
      {showEditor && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm animate-fade-in"
            onClick={() => !submitting && setShowEditor(false)}
          ></div>
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up relative z-10 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                <Bell className="mr-3 text-brand-600" size={28} />
                {editingAnnouncement ? '编辑公告' : '发布新公告'}
              </h2>
              <button
                onClick={() => !submitting && setShowEditor(false)}
                className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <XCircle size={28} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">公告标题 *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                  placeholder="输入公告标题"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">公告内容 *</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={8}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="详细描述公告内容"
                />
              </div>

              <div className="flex items-center p-4 bg-amber-50 rounded-xl border border-amber-100">
                <AlertCircle size={20} className="text-amber-600 mr-3 flex-shrink-0" />
                <div className="flex-1">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.pinned}
                      onChange={(e) => setFormData({ ...formData, pinned: e.target.checked })}
                      className="w-5 h-5 text-brand-600 border-amber-300 rounded focus:ring-brand-500 mr-3"
                    />
                    <div>
                      <span className="text-sm font-bold text-amber-900">置顶公告</span>
                      <p className="text-xs text-amber-700">置顶后将在首页优先显示</p>
                    </div>
                  </label>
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
                  onClick={handleSaveAnnouncement}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-200 transition-all active:scale-95 flex items-center justify-center disabled:opacity-50"
                >
                  <Save size={20} className="mr-2" />
                  {submitting ? '保存中...' : editingAnnouncement ? '保存修改' : '发布公告'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnouncementManagement;

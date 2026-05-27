import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarHeart,
  UserCircle,
  LogOut,
  Menu,
  X,
  Users,
  Award,
  Bell,
  Home,
  Search,
  Settings,
  ClipboardCheck,
  Megaphone
} from 'lucide-react';
import { User, Role } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentUser, onLogout }) => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  
  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname.startsWith(path);

  const NavLink = ({ path, icon: Icon, label }: { path: string; icon: any; label: string }) => (
    <Link
      to={path}
      className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 text-sm font-medium ${
        isActive(path)
          ? 'bg-brand-600 text-white shadow-md shadow-brand-200 scale-105'
          : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
      }`}
      onClick={() => setMobileMenuOpen(false)}
    >
      <Icon size={18} />
      <span>{label}</span>
    </Link>
  );

  if (!currentUser) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-brand-200 selection:text-brand-900">
      {/* Top Navigation Bar */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
          scrolled 
            ? 'bg-white/90 backdrop-blur-md border-slate-200 shadow-sm py-2' 
            : 'bg-white border-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-brand-400 to-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200 transform group-hover:rotate-12 transition-transform duration-300">
                <CalendarHeart className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none group-hover:text-brand-600 transition-colors">志愿<span className="text-brand-600">连心</span></h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Volunteer Connect</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-2">
              {currentUser.role === Role.ADMIN ? (
                <>
                  <NavLink path="/dashboard" icon={LayoutDashboard} label="控制台" />
                  <NavLink path="/admin/users" icon={Users} label="用户管理" />
                  <NavLink path="/activities" icon={CalendarHeart} label="活动管理" />
                  <NavLink path="/admin/attendance" icon={ClipboardCheck} label="活动签到" />
                  <NavLink path="/admin/announcements" icon={Megaphone} label="公告管理" />
                </>
              ) : (
                <>
                  <NavLink path="/dashboard" icon={Home} label="首页" />
                  <NavLink path="/activities" icon={Search} label="找活动" />
                  <NavLink path="/profile" icon={Award} label="我的成就" />
                </>
              )}
            </div>

            {/* User Menu */}
            <div className="hidden lg:flex items-center space-x-6">
              <button className="relative p-2 text-slate-400 hover:text-brand-600 transition-colors hover:bg-slate-100 rounded-full">
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              </button>
              
              <div className="flex items-center space-x-3 pl-6 border-l border-slate-200 group relative">
              <div className="text-right hidden xl:block">
                <p className="text-sm font-bold text-slate-800">{currentUser.realName || currentUser.username}</p>
                  <p className="text-xs text-slate-500">{currentUser.role === Role.ADMIN ? '系统管理员' : '认证志愿者'}</p>
                </div>
                <div className="relative">
                  <img 
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=60'} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md cursor-pointer ring-2 ring-transparent group-hover:ring-brand-200 transition-all" 
                  />
                  <div className="absolute right-0 top-full mt-4 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right z-50 p-2">
                    <div className="px-4 py-3 border-b border-slate-50 mb-2">
                       <p className="text-sm font-bold text-slate-800">{currentUser.realName || currentUser.username}</p>
                       <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                    </div>
                    <Link to="/profile" className="flex items-center w-full px-4 py-2.5 text-sm text-slate-600 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-colors">
                       <UserCircle size={16} className="mr-2" /> 个人中心
                    </Link>
                    <button 
                       onClick={onLogout}
                       className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-1"
                     >
                       <LogOut size={16} className="mr-2" /> 退出登录
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden text-slate-600 hover:text-brand-600 p-2 bg-slate-50 rounded-lg"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 absolute w-full shadow-xl animate-slide-up">
            <div className="px-4 pt-2 pb-6 space-y-2">
              <div className="flex items-center space-x-3 p-4 mb-4 bg-slate-50 rounded-2xl">
                <img src={currentUser.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=60'} alt="Profile" className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
                <div>
                  <p className="font-bold text-slate-900">{currentUser.realName || currentUser.username}</p>
                  <p className="text-xs text-slate-500">{currentUser.role === Role.ADMIN ? '管理员' : '志愿者'}</p>
                </div>
              </div>
              
              {currentUser.role === Role.ADMIN ? (
                <>
                  <NavLink path="/dashboard" icon={LayoutDashboard} label="控制台" />
                  <NavLink path="/admin/users" icon={Users} label="用户管理" />
                  <NavLink path="/activities" icon={CalendarHeart} label="活动管理" />
                  <NavLink path="/admin/attendance" icon={ClipboardCheck} label="活动签到" />
                  <NavLink path="/admin/announcements" icon={Megaphone} label="公告管理" />
                </>
              ) : (
                <>
                  <NavLink path="/dashboard" icon={Home} label="首页" />
                  <NavLink path="/activities" icon={Search} label="寻找志愿活动" />
                  <NavLink path="/profile" icon={Award} label="我的证书与时长" />
                </>
              )}
              <div className="border-t border-slate-100 my-2 pt-2"></div>
              <button 
                onClick={onLogout}
                className="w-full flex items-center space-x-2 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut size={18} />
                <span>退出登录</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content Spacer for Fixed Header */}
      <div className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[calc(100vh-4rem)]">
        {children}
      </div>
      
      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
          <div className="mb-4 md:mb-0 text-center md:text-left">
             <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                <div className="w-6 h-6 bg-brand-500 rounded-lg flex items-center justify-center">
                   <CalendarHeart size={14} className="text-white" />
                </div>
                <span className="font-bold text-slate-800">志愿连心</span>
             </div>
             <p>&copy; 2025 安徽三联学院志愿服务管理系统. All rights reserved.</p>
          </div>
          <div className="flex space-x-6 text-slate-400">
             <a href="#" className="hover:text-brand-600 transition-colors">关于我们</a>
             <a href="#" className="hover:text-brand-600 transition-colors">隐私政策</a>
             <a href="#" className="hover:text-brand-600 transition-colors">联系支持</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, Settings, BookOpen, UserCircle, CheckCircle, Clock, BarChart3, CreditCard } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import clsx from 'clsx';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useContext(AuthContext);

  const getLinksByRole = () => {
    const role = user?.role;
    
    const commonLinks = [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Profile Settings', path: '/dashboard/settings', icon: Settings },
    ];

    if (role === 'Admin') {
      return [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Analytics', path: '/dashboard/admin-overview', icon: BarChart3 },
        { name: 'Manage Mentors', path: '/dashboard/admin-mentors', icon: CheckCircle },
        { name: 'Manage Students', path: '/dashboard/admin-students', icon: Users },
        { name: 'Manage Bookings', path: '/dashboard/admin-bookings', icon: CreditCard },
        { name: 'Settings', path: '/dashboard/settings', icon: Settings },
      ];
    }

    if (role === 'Mentor') {
      return [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Edit Profile', path: '/dashboard/mentor-profile', icon: UserCircle },
        { name: 'My Schedule', path: '/dashboard/schedule', icon: Calendar },
        { name: 'Upcoming Sessions', path: '/dashboard/sessions', icon: Users },
        { name: 'Session History', path: '/dashboard/history', icon: Clock },
        { name: 'Settings', path: '/dashboard/settings', icon: Settings },
      ];
    }

    if (role === 'Student') {
      return [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Find Mentors', path: '/mentors', icon: BookOpen },
        { name: 'Upcoming Sessions', path: '/dashboard/sessions', icon: Calendar },
        { name: 'Session History', path: '/dashboard/history', icon: Clock },
        { name: 'Settings', path: '/dashboard/settings', icon: Settings },
      ];
    }

    return commonLinks;
  };

  const links = getLinksByRole();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-white border-r transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:block',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center border-b px-6 lg:hidden">
          <h2 className="text-xl font-bold text-indigo-600">MentorConnect</h2>
        </div>
        
        <nav className="space-y-1 p-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === '/dashboard'}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  )
                }
              >
                <Icon className="h-5 w-5" />
                {link.name}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;

import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import StatCard from '../components/common/StatCard';
import { Users, Calendar, DollarSign, UserCircle, BookOpen, BarChart3 } from 'lucide-react';

/**
 * Main dashboard page — renders context-aware content based on user role.
 * Admin sees aggregate stats, Mentor/Student see their session counts.
 */
const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch bookings for all roles
        const bookingRes = await api.get('/bookings');
        const allBookings = bookingRes.data.data || [];
        setBookings(allBookings);

        // Admin gets extra analytics
        if (user?.role === 'Admin') {
          const analyticsRes = await api.get('/admin/analytics');
          setStats(analyticsRes.data.data);
        }
      } catch (err) {
        console.error('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user]);

  const upcomingCount = bookings.filter(b => b.status === 'Confirmed').length;
  const completedCount = bookings.filter(b => b.status === 'Completed').length;

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}! 👋</h1>
        <p className="mt-2 text-gray-600">
          This is your {user?.role} dashboard. From here you can manage your activities and settings.
        </p>
      </div>

      {/* Role-specific stat cards */}
      {user?.role === 'Admin' && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Revenue" value={`$${stats.totalRevenue?.toLocaleString()}`} icon={DollarSign} color="green" />
          <StatCard title="Students" value={stats.totalStudents} icon={Users} color="blue" />
          <StatCard title="Mentors" value={stats.totalMentors} icon={UserCircle} color="indigo" subtitle={`${stats.pendingMentors} pending approval`} />
          <StatCard title="Bookings" value={stats.totalBookings} icon={Calendar} color="amber" />
        </div>
      )}

      {(user?.role === 'Student' || user?.role === 'Mentor') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Upcoming Sessions" value={upcomingCount} icon={Calendar} color="indigo" />
          <StatCard title="Completed Sessions" value={completedCount} icon={Users} color="green" />
          <StatCard title="Total Sessions" value={bookings.length} icon={BarChart3} color="blue" />
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Recent bookings preview */}
        <div className="rounded-xl bg-white p-6 shadow-sm border col-span-2">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Sessions</h3>
          {bookings.length === 0 ? (
            <p className="text-sm text-gray-500">No sessions yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 5).map(b => {
                const isMentor = user.role === 'Mentor';
                const otherPerson = isMentor ? b.student : b.mentor?.user;
                return (
                  <div key={b._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">
                        {otherPerson?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{otherPerson?.name || 'N/A'}</p>
                        <p className="text-xs text-gray-500">{b.date} at {b.time}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      b.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                      b.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      b.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl bg-white p-6 shadow-sm border">
          <h3 className="font-semibold text-gray-900">Quick Actions</h3>
          <div className="mt-4 space-y-2">
            {user?.role === 'Mentor' && (
              <>
                <Link to="/dashboard/mentor-profile" className="block text-center w-full rounded-md bg-indigo-50 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100">
                  Edit Mentor Profile
                </Link>
                <Link to="/dashboard/sessions" className="block text-center w-full rounded-md bg-green-50 py-2 text-sm font-medium text-green-700 hover:bg-green-100">
                  View Upcoming Sessions
                </Link>
              </>
            )}
            {user?.role === 'Admin' && (
              <>
                <Link to="/dashboard/admin-overview" className="block text-center w-full rounded-md bg-indigo-50 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100">
                  View Analytics
                </Link>
                <Link to="/dashboard/admin-mentors" className="block text-center w-full rounded-md bg-green-50 py-2 text-sm font-medium text-green-700 hover:bg-green-100">
                  Review Mentor Applications
                </Link>
                <Link to="/dashboard/admin-bookings" className="block text-center w-full rounded-md bg-amber-50 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100">
                  Manage Bookings
                </Link>
              </>
            )}
            {user?.role === 'Student' && (
              <>
                <Link to="/mentors" className="block text-center w-full rounded-md bg-indigo-50 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100">
                  Find Mentors
                </Link>
                <Link to="/dashboard/sessions" className="block text-center w-full rounded-md bg-green-50 py-2 text-sm font-medium text-green-700 hover:bg-green-100">
                  View Upcoming Sessions
                </Link>
              </>
            )}
            <Link to="/dashboard/settings" className="block text-center w-full rounded-md bg-gray-50 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
              View Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

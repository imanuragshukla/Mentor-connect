import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import StatCard from '../../components/common/StatCard';
import { Users, UserCircle, DollarSign, Calendar, Clock, CheckCircle } from 'lucide-react';

/**
 * Admin Overview / Analytics Dashboard
 * Shows revenue, user counts, booking breakdowns, and recent activity
 */
const AdminOverview = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/admin/analytics');
        setAnalytics(res.data.data);
      } catch (err) {
        setError('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 text-center py-10">{error}</div>;
  }

  const { statusBreakdown = {}, monthlyRevenue = [], recentBookings = [] } = analytics;

  // Month names for chart labels
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Calculate max revenue for bar chart scaling
  const maxRev = Math.max(...monthlyRevenue.map(m => m.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Platform overview and analytics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={`$${analytics.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="green"
          subtitle="From confirmed bookings"
        />
        <StatCard
          title="Total Students"
          value={analytics.totalStudents}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Mentors"
          value={analytics.totalMentors}
          icon={UserCircle}
          color="indigo"
          subtitle={`${analytics.approvedMentors} approved, ${analytics.pendingMentors} pending`}
        />
        <StatCard
          title="Total Bookings"
          value={analytics.totalBookings}
          icon={Calendar}
          color="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
          {monthlyRevenue.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No revenue data yet</p>
          ) : (
            <div className="flex items-end gap-2 h-48">
              {monthlyRevenue.map((m, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                  <span className="text-xs font-medium text-gray-700 mb-1">${m.revenue}</span>
                  <div
                    className="w-full bg-indigo-500 rounded-t-md transition-all duration-300 min-h-[4px]"
                    style={{ height: `${(m.revenue / maxRev) * 100}%` }}
                  ></div>
                  <span className="text-xs text-gray-500 mt-2">
                    {monthNames[(m._id.month - 1)]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking Status Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Status</h3>
          <div className="space-y-4">
            {[
              { label: 'Confirmed', count: statusBreakdown.Confirmed || 0, color: 'bg-green-500' },
              { label: 'Pending', count: statusBreakdown.Pending || 0, color: 'bg-yellow-500' },
              { label: 'Completed', count: statusBreakdown.Completed || 0, color: 'bg-blue-500' },
              { label: 'Cancelled', count: statusBreakdown.Cancelled || 0, color: 'bg-red-500' },
            ].map((item) => {
              const total = analytics.totalBookings || 1;
              const pct = Math.round((item.count / total) * 100);
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{item.label}</span>
                    <span className="font-medium text-gray-900">{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`${item.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mentor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentBookings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No bookings yet</td>
                </tr>
              ) : (
                recentBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{b.student?.name || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{b.mentor?.user?.name || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.date} {b.time}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${b.amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        b.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                        b.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        b.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;

import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

/**
 * Admin Mentors Management Page
 * Displays all mentors with search, status filter, pagination, and approve/reject
 */
const MentorsList = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchMentors = async (currentPage = 1, searchQuery = '', status = '') => {
    setLoading(true);
    try {
      let url = `/admin/mentors?page=${currentPage}&limit=10`;
      if (searchQuery) url += `&search=${searchQuery}`;
      if (status) url += `&status=${status}`;
      const res = await api.get(url);
      setMentors(res.data.data);
      setPage(res.data.page);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to load mentors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors(1, search, statusFilter);
  }, [search, statusFilter]);

  const handlePageChange = (newPage) => {
    fetchMentors(newPage, search, statusFilter);
  };

  const toggleApproval = async (id, currentStatus) => {
    try {
      await api.put(`/admin/mentors/${id}/status`, {
        isApproved: !currentStatus
      });
      // Update local state
      setMentors(mentors.map(m =>
        m._id === id ? { ...m, isApproved: !currentStatus } : m
      ));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Mentor Approvals</h2>
          <p className="text-sm text-gray-500">{total} total mentors</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-72">
            <SearchBar value={search} onChange={setSearch} placeholder="Search name, email, or skill..." />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
          </div>
        ) : error ? (
          <div className="text-red-500 text-center py-10">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mentor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experience</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price/hr</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mentors.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                        No mentors found.
                      </td>
                    </tr>
                  ) : (
                    mentors.map((mentor) => (
                      <tr key={mentor._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              {mentor.user?.profilePicture && mentor.user.profilePicture !== 'default.jpg' ? (
                                <img
                                  className="h-10 w-10 rounded-full object-cover"
                                  src={mentor.user.profilePicture.startsWith('http') ? mentor.user.profilePicture : `http://localhost:5000${mentor.user.profilePicture}`}
                                  alt=""
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                                  {mentor.user?.name?.charAt(0) || 'M'}
                                </div>
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{mentor.user?.name || 'Unknown User'}</div>
                              <div className="text-sm text-gray-500">{mentor.user?.email || 'No email'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{mentor.experience} years</div>
                          <div className="text-xs text-gray-500">{mentor.skills.slice(0, 2).join(', ')}{mentor.skills.length > 2 ? '...' : ''}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${mentor.hourlyPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {mentor.isApproved ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => toggleApproval(mentor._id, mentor.isApproved)}
                            className={`inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white ${
                              mentor.isApproved
                                ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                                : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                            } focus:outline-none focus:ring-2 focus:ring-offset-2`}
                          >
                            {mentor.isApproved ? (
                              <>
                                <XCircle className="w-4 h-4 mr-1.5" />
                                Revoke
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 mr-1.5" />
                                Approve
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pages={pages} onPageChange={handlePageChange} />
          </>
        )}
      </div>
    </div>
  );
};

export default MentorsList;

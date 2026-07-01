import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { Calendar, Clock, Edit } from 'lucide-react';

const MentorSchedule = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/mentors/profile');
        if (res.data.success && res.data.data) {
          setProfile(res.data.data);
        }
      } catch (err) {
        setError('Failed to load schedule.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-10"><div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div></div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-10">{error}</div>;
  }

  if (!profile) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-10 text-center">
        <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Schedule Available</h3>
        <p className="text-gray-500 mb-6">You need to set up your profile and availability before you can view your schedule.</p>
        <Link to="/dashboard/mentor-profile" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
          Set up Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">My Availability Schedule</h2>
            <p className="text-sm text-gray-500 mt-1">This is when students can book sessions with you.</p>
          </div>
          <Link to="/dashboard/mentor-profile" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800">
            <Edit className="w-4 h-4 mr-1" /> Edit
          </Link>
        </div>
        <div className="p-6">
          {profile.availability && profile.availability.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {profile.availability.map((slot, idx) => (
                <div key={idx} className="flex items-center p-4 bg-indigo-50 border border-indigo-100 rounded-lg">
                  <Clock className="h-5 w-5 text-indigo-500 mr-3 shrink-0" />
                  <span className="text-gray-800 font-medium">{slot}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              You haven't set any availability slots yet.
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden p-6 text-center">
        <p className="text-gray-600 mb-4">Want to see who booked these slots?</p>
        <Link to="/dashboard/sessions" className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
          View Upcoming Sessions
        </Link>
      </div>
    </div>
  );
};

export default MentorSchedule;

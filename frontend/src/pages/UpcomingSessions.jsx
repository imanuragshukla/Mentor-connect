import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Clock, Video } from 'lucide-react';

const UpcomingSessions = () => {
  const { user } = useContext(AuthContext);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get('/bookings');
        // Filter for Confirmed (or Pending if we want to show them)
        const upcoming = res.data.data.filter(b => b.status === 'Confirmed' || b.status === 'Pending');
        setSessions(upcoming);
      } catch (err) {
        setError('Failed to load upcoming sessions.');
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-10"><div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div></div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-10">{error}</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800">Upcoming Sessions</h2>
        <p className="text-sm text-gray-500 mt-1">Manage your scheduled mentoring sessions</p>
      </div>

      <div className="divide-y divide-gray-200">
        {sessions.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            You have no upcoming sessions.
            {user?.role === 'Student' && (
              <div className="mt-4">
                <Link to="/mentors" className="text-indigo-600 hover:text-indigo-800 font-medium">Find a Mentor</Link>
              </div>
            )}
          </div>
        ) : (
          sessions.map(session => {
            const isMentor = user.role === 'Mentor';
            const otherPerson = isMentor ? session.student : session.mentor.user;

            return (
              <div key={session._id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  
                  <div className="flex items-center mb-4 md:mb-0">
                    <div className="h-12 w-12 flex-shrink-0">
                      {otherPerson.profilePicture ? (
                        <img 
                          className="h-12 w-12 rounded-full object-cover" 
                          src={otherPerson.profilePicture.startsWith('http') ? otherPerson.profilePicture : `http://localhost:5000${otherPerson.profilePicture}`} 
                          alt="" 
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl">
                          {otherPerson.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-bold text-gray-900">{otherPerson.name}</h4>
                      <p className="text-sm text-gray-500">{isMentor ? 'Student' : 'Mentor'}</p>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 md:space-y-0 md:flex-row md:space-x-8 mb-4 md:mb-0">
                    <div className="flex items-center text-gray-700">
                      <Calendar className="h-5 w-5 mr-2 text-indigo-500" />
                      <span className="font-medium">{session.date}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Clock className="h-5 w-5 mr-2 text-indigo-500" />
                      <span className="font-medium">{session.time}</span>
                    </div>
                  </div>

                  <div>
                    {session.status === 'Confirmed' ? (
                      <Link 
                        to={`/meeting/${session.meetingRoomId}`}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 w-full md:w-auto justify-center"
                      >
                        <Video className="mr-2 h-4 w-4" />
                        Join Meeting
                      </Link>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                        Pending Payment
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UpcomingSessions;

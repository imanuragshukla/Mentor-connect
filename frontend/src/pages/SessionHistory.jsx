import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';

const SessionHistory = () => {
  const { user } = useContext(AuthContext);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get('/bookings');
        // Filter for Completed or Cancelled
        const history = res.data.data.filter(b => b.status === 'Completed' || b.status === 'Cancelled' || new Date(b.date) < new Date());
        setSessions(history);
      } catch (err) {
        setError('Failed to load session history.');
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
        <h2 className="text-xl font-semibold text-gray-800">Session History</h2>
        <p className="text-sm text-gray-500 mt-1">Review your past mentoring sessions</p>
      </div>

      <div className="divide-y divide-gray-200">
        {sessions.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            You have no past sessions.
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
                          className="h-12 w-12 rounded-full object-cover grayscale" 
                          src={otherPerson.profilePicture.startsWith('http') ? otherPerson.profilePicture : `http://localhost:5000${otherPerson.profilePicture}`} 
                          alt="" 
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xl">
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
                    <div className="flex items-center text-gray-500">
                      <Calendar className="h-5 w-5 mr-2 text-gray-400" />
                      <span className="font-medium">{session.date}</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <Clock className="h-5 w-5 mr-2 text-gray-400" />
                      <span className="font-medium">{session.time}</span>
                    </div>
                  </div>

                  <div>
                    {session.status === 'Cancelled' ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                        <XCircle className="mr-1.5 h-4 w-4" /> Cancelled
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                        <CheckCircle className="mr-1.5 h-4 w-4" /> Past Session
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

export default SessionHistory;

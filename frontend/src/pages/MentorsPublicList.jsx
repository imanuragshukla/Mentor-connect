import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Search, Star, Filter, ArrowRight, User as UserIcon } from 'lucide-react';
import Navbar from '../components/layout/Navbar';

const MentorsPublicList = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    skills: '',
    experience: '',
    maxPrice: '',
    rating: ''
  });

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async (currentFilters = filters) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (currentFilters.skills) queryParams.append('skills', currentFilters.skills);
      if (currentFilters.experience) queryParams.append('experience', currentFilters.experience);
      if (currentFilters.maxPrice) queryParams.append('maxPrice', currentFilters.maxPrice);
      if (currentFilters.rating) queryParams.append('rating', currentFilters.rating);

      const res = await api.get(`/mentors?${queryParams.toString()}`);
      setMentors(res.data.data);
    } catch (err) {
      console.error('Failed to fetch mentors', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMentors(filters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onMenuClick={() => {}} />
      
      {/* Header */}
      <div className="bg-indigo-600 pb-24 pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-white sm:text-5xl sm:tracking-tight lg:text-6xl">
              Find Your Perfect Mentor
            </h1>
            <p className="max-w-xl mt-5 mx-auto text-xl text-indigo-100">
              Connect with industry experts to accelerate your learning and career.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <form onSubmit={handleSearch} className="p-4 sm:p-6 bg-white border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Skills (e.g. React, Node)</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="skills"
                    value={filters.skills}
                    onChange={handleFilterChange}
                    className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                    placeholder="Search skills..."
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min. Experience (Yrs)</label>
                <input
                  type="number"
                  name="experience"
                  value={filters.experience}
                  onChange={handleFilterChange}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                  placeholder="e.g. 2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max. Price ($/hr)</label>
                <input
                  type="number"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                  placeholder="e.g. 50"
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Apply Filters
                </button>
              </div>
            </div>
          </form>

          {/* Results */}
          <div className="bg-gray-50 p-4 sm:p-6 min-h-[400px]">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
              </div>
            ) : mentors.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                <Search className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No mentors found</h3>
                <p className="mt-1 text-sm text-gray-500">Try adjusting your filters or search terms.</p>
                <div className="mt-6">
                  <button
                    onClick={() => {
                      setFilters({ skills: '', experience: '', maxPrice: '', rating: '' });
                      fetchMentors({ skills: '', experience: '', maxPrice: '', rating: '' });
                    }}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mentors.map((mentor) => (
                  <div key={mentor._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-6">
                      <div className="flex items-center">
                        {mentor.user?.profilePicture ? (
                          <img 
                            className="h-16 w-16 rounded-full object-cover border-2 border-indigo-100" 
                            src={mentor.user.profilePicture.startsWith('http') ? mentor.user.profilePicture : `http://localhost:5000${mentor.user.profilePicture}`} 
                            alt="" 
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl border-2 border-indigo-200">
                            {mentor.user?.name?.charAt(0) || <UserIcon />}
                          </div>
                        )}
                        <div className="ml-4">
                          <h3 className="text-lg font-bold text-gray-900">{mentor.user?.name || 'Mentor'}</h3>
                          <div className="flex items-center text-sm text-gray-500 mt-1">
                            <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                            <span className="font-medium text-gray-700 mr-1">{mentor.rating || 'New'}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 line-clamp-2 h-10">
                          {mentor.bio || 'No bio available.'}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 h-14 overflow-hidden">
                        {mentor.skills.slice(0, 5).map((skill, idx) => (
                          <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                            {skill}
                          </span>
                        ))}
                        {mentor.skills.length > 5 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            +{mentor.skills.length - 5}
                          </span>
                        )}
                      </div>

                      <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500">Hourly Rate</p>
                          <p className="text-lg font-bold text-gray-900">${mentor.hourlyPrice}</p>
                        </div>
                        <Link
                          to={`/mentors/${mentor._id}`}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        >
                          View Profile <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentorsPublicList;

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Star, MapPin, Briefcase, Languages, Calendar, FileText, ArrowLeft, User as UserIcon, X } from 'lucide-react';
import Navbar from '../components/layout/Navbar';

const MentorProfileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = React.useContext(AuthContext);
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking state
  const [showModal, setShowModal] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  
  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    }
  }, []);

  useEffect(() => {
    const fetchMentor = async () => {
      try {
        const res = await api.get(`/mentors/${id}`);
        setMentor(res.data.data);
      } catch (err) {
        setError('Mentor not found or failed to load');
      } finally {
        setLoading(false);
      }
    };
    fetchMentor();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error || !mentor) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{error}</h2>
        <Link to="/mentors" className="text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Mentors
        </Link>
      </div>
    );
  }

  const handleRazorpayPayment = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login as a student to book a session.");
      navigate('/login');
      return;
    }
    if (user.role === 'Mentor' || user.role === 'Admin') {
      alert("Only students can book sessions.");
      return;
    }
    if (!bookingDate || !bookingTime) {
      alert("Please select a date and time");
      return;
    }

    setBookingLoading(true);
    try {
      // 1. Create order
      const orderRes = await api.post('/bookings/create-order', {
        mentorId: mentor._id,
        date: bookingDate,
        time: bookingTime
      });

      const orderData = orderRes.data.data;
      
      // If backend couldn't create a real order due to missing keys, simulate the payment
      if (orderData.mock) {
        alert("Test Mode: Simulating successful payment since no Razorpay keys are configured.");
        await api.post('/bookings/verify-payment', {
          bookingId: orderData.bookingId,
          razorpay_order_id: orderData.order.id,
          razorpay_payment_id: 'mock_pay_' + Date.now(),
          razorpay_signature: 'mock_sig',
          isMock: true
        });
        setShowModal(false);
        navigate('/dashboard/sessions');
        return;
      }
      
      // 2. Open Razorpay
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'dummy_key_id',
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'MentorConnect',
        description: `Session with ${orderData.mentorName}`,
        order_id: orderData.order.id,
        handler: async function (response) {
          try {
            // 3. Verify payment
            await api.post('/bookings/verify-payment', {
              bookingId: orderData.bookingId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              isMock: false
            });
            alert("Payment successful! Session booked.");
            navigate('/dashboard/sessions');
          } catch (err) {
            console.error(err);
            alert("Payment verification failed.");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: '#4f46e5'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        alert("Payment Failed. " + response.error.description);
      });
      rzp.open();

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to initiate booking');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleBypassPayment = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login as a student to book a session.");
      navigate('/login');
      return;
    }
    if (user.role === 'Mentor' || user.role === 'Admin') {
      alert("Only students can book sessions.");
      return;
    }
    if (!bookingDate || !bookingTime) {
      alert("Please select a date and time");
      return;
    }
    
    setBookingLoading(true);
    try {
      const orderRes = await api.post('/bookings/create-order', {
        mentorId: mentor._id,
        date: bookingDate,
        time: bookingTime
      });

      const orderData = orderRes.data.data;
      
      await api.post('/bookings/verify-payment', {
        bookingId: orderData.bookingId,
        razorpay_order_id: orderData.order?.id || 'mock_order_' + Date.now(),
        razorpay_payment_id: 'mock_pay_' + Date.now(),
        razorpay_signature: 'mock_sig',
        isMock: true
      });
      
      alert("Payment Successful! Session booked.");
      setShowModal(false);
      navigate('/dashboard/sessions');

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to initiate booking');
    } finally {
      setBookingLoading(false);
    }
  };

  

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onMenuClick={() => {}} />
      
      {/* Cover Profile Header */}
      <div className="bg-white border-b border-gray-200 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/mentors" className="text-sm text-gray-500 hover:text-indigo-600 inline-flex items-center mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to all mentors
          </Link>
          
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex items-center">
              {mentor.user?.profilePicture ? (
                <img 
                  className="h-24 w-24 md:h-32 md:w-32 rounded-full object-cover border-4 border-white shadow-lg" 
                  src={mentor.user.profilePicture.startsWith('http') ? mentor.user.profilePicture : `http://localhost:5000${mentor.user.profilePicture}`} 
                  alt="" 
                />
              ) : (
                <div className="h-24 w-24 md:h-32 md:w-32 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-3xl border-4 border-white shadow-lg">
                  {mentor.user?.name?.charAt(0) || <UserIcon className="h-12 w-12" />}
                </div>
              )}
              
              <div className="ml-6">
                <h1 className="text-3xl font-bold text-gray-900">{mentor.user?.name}</h1>
                <div className="mt-2 flex items-center text-sm text-gray-500 flex-wrap gap-4">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 mr-1.5 fill-current" />
                    <span className="font-semibold text-gray-700 mr-1">{mentor.rating || 'New'}</span>
                    <span>(0 reviews)</span>
                  </div>
                  <div className="flex items-center">
                    <Briefcase className="h-4 w-4 mr-1.5 text-gray-400" />
                    {mentor.experience} Years Experience
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex flex-col md:mt-0 md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-3">
              <div className="bg-indigo-50 px-6 py-3 rounded-lg text-center md:mr-4 border border-indigo-100">
                <p className="text-sm text-indigo-800 font-medium">Hourly Rate</p>
                <p className="text-2xl font-bold text-indigo-600">${mentor.hourlyPrice}</p>
              </div>
              <button 
                onClick={() => setShowModal(true)}
                className="inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Book a Session
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About Me</h2>
              <div className="prose prose-indigo max-w-none text-gray-600">
                <p className="whitespace-pre-wrap">{mentor.bio || 'This mentor has not provided a bio yet.'}</p>
              </div>
            </section>

            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Skills & Expertise</h2>
              <div className="flex flex-wrap gap-2">
                {mentor.skills?.map((skill, idx) => (
                  <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {skill}
                  </span>
                )) || <span className="text-gray-500">No skills listed</span>}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Info</h3>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <Languages className="flex-shrink-0 h-5 w-5 text-gray-400 mt-0.5" />
                  <div className="ml-3 text-sm text-gray-900">
                    <span className="block font-medium text-gray-500">Languages</span>
                    {mentor.languages?.join(', ') || 'English'}
                  </div>
                </li>
                {mentor.availability && mentor.availability.length > 0 && (
                  <li className="flex items-start">
                    <Calendar className="flex-shrink-0 h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="ml-3 text-sm text-gray-900">
                      <span className="block font-medium text-gray-500">Availability</span>
                      <ul className="list-disc pl-4 mt-1 space-y-1">
                        {mentor.availability.map((av, i) => <li key={i}>{av}</li>)}
                      </ul>
                    </div>
                  </li>
                )}
              </ul>
            </section>

            {(mentor.linkedinUrl || mentor.resumeUrl) && (
              <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Links & Documents</h3>
                <div className="space-y-3">
                  {mentor.linkedinUrl && (
                    <a href={mentor.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
                      <Linkedin className="h-5 w-5 mr-2" />
                      LinkedIn Profile
                    </a>
                  )}
                  {mentor.resumeUrl && (
                    <a href={mentor.resumeUrl.startsWith('http') ? mentor.resumeUrl : `http://localhost:5000${mentor.resumeUrl}`} target="_blank" rel="noreferrer" className="flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors">
                      <FileText className="h-5 w-5 mr-2" />
                      Download Resume
                    </a>
                  )}
                </div>
              </section>
            )}
          </div>
          
        </div>
      </div>

      {/* Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowModal(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">Book Session with {mentor.user?.name}</h3>
                    <button type="button" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-500">
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  <div className="mt-2 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date</label>
                      <input 
                        type="date" 
                        required 
                        min={new Date().toISOString().split('T')[0]}
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Time</label>
                      <input 
                        type="time" 
                        required
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" 
                      />
                    </div>
                    <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                      Total Amount to Pay: <span className="font-bold">${mentor.hourlyPrice}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse sm:gap-2">
                  <button 
                    type="button" 
                    onClick={handleRazorpayPayment}
                    disabled={bookingLoading}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto sm:text-sm disabled:opacity-50 mt-3 sm:mt-0"
                  >
                    {bookingLoading ? 'Processing...' : 'Pay with Razorpay'}
                  </button>
                  <button 
                    type="button" 
                    onClick={handleBypassPayment}
                    disabled={bookingLoading}
                    className="w-full inline-flex justify-center rounded-md border border-indigo-200 shadow-sm px-4 py-2 bg-indigo-50 text-base font-medium text-indigo-700 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto sm:text-sm mt-3 sm:mt-0"
                  >
                    Bypass Payment (Dev Mode)
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:mr-auto sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorProfileDetails;

import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Bell, Shield, LogOut } from 'lucide-react';

const Settings = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Account Settings</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your account preferences and settings.</p>
        </div>

        <div className="p-6 divide-y divide-gray-100">
          {/* Profile Section */}
          <div className="py-6 first:pt-0">
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Personal Information</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Your account is registered as a <span className="font-semibold">{user?.role}</span>.
                  </p>
                  <div className="mt-3 text-sm text-gray-700">
                    <p><span className="font-medium">Name:</span> {user?.name}</p>
                    <p><span className="font-medium">Email:</span> {user?.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Section */}
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-green-50 rounded-lg text-green-600">
                  <Bell className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Email Notifications</h3>
                  <p className="text-sm text-gray-500 mt-1">Receive emails for new bookings, cancellations, and reminders.</p>
                </div>
              </div>
              <div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                  <Shield className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Security</h3>
                  <p className="text-sm text-gray-500 mt-1">Update your password to keep your account secure.</p>
                </div>
              </div>
              <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                Change Password
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="py-6 pb-0">
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-red-50 rounded-lg text-red-600">
                  <LogOut className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-red-600">Logout</h3>
                  <p className="text-sm text-gray-500 mt-1">Sign out of your account on this device.</p>
                </div>
              </div>
              <button 
                onClick={logout}
                className="inline-flex items-center px-4 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Sign Out
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;

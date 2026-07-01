import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Save, Upload, Sparkles, X } from 'lucide-react';

const ProfileEditor = () => {
  const [formData, setFormData] = useState({
    bio: '',
    skills: '',
    experience: '',
    languages: 'English',
    hourlyPrice: '',
    availability: '',
    linkedinUrl: '',
  });
  
  const [files, setFiles] = useState({
    resume: null,
    profilePicture: null
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [previewImage, setPreviewImage] = useState(null);
  const [resumeUrl, setResumeUrl] = useState('');

  // AI extraction state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState(null); // { professionalSummary, skills, experienceHighlights, technologyTags }

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/mentors/profile');
      if (res.data.success && res.data.data) {
        const profile = res.data.data;
        setFormData({
          bio: profile.bio || '',
          skills: profile.skills.join(', ') || '',
          experience: profile.experience || '',
          languages: profile.languages.join(', ') || 'English',
          hourlyPrice: profile.hourlyPrice || '',
          availability: profile.availability.join(', ') || '',
          linkedinUrl: profile.linkedinUrl || '',
        });
        setResumeUrl(profile.resumeUrl || '');
        
        // Load existing AI data if present
        if (profile.professionalSummary || profile.experienceHighlights?.length || profile.technologyTags?.length) {
          setAiData({
            professionalSummary: profile.professionalSummary || '',
            skills: profile.skills || [],
            experienceHighlights: profile.experienceHighlights || [],
            technologyTags: profile.technologyTags || [],
          });
        }

        if (profile.user?.profilePicture) {
          setPreviewImage(profile.user.profilePicture.startsWith('http') 
            ? profile.user.profilePicture 
            : `http://localhost:5000${profile.user.profilePicture}`);
        }
      }
    } catch (error) {
      if (error.response?.status !== 404) {
        setMessage({ text: 'Failed to load profile', type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    if (selectedFiles.length > 0) {
      setFiles({ ...files, [name]: selectedFiles[0] });
      
      if (name === 'profilePicture') {
        const url = URL.createObjectURL(selectedFiles[0]);
        setPreviewImage(url);
      }
    }
  };

  // AI Profile Enhancement
  const handleAiExtract = async () => {
    if (!formData.bio && !resumeUrl) {
      setMessage({ text: 'Please add a bio or upload a resume first, then click AI Enhance.', type: 'error' });
      return;
    }
    setAiLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await api.post('/mentors/ai-extract', {
        bio: formData.bio,
        linkedinUrl: formData.linkedinUrl,
        resumeUrl: resumeUrl
      });
      if (res.data.success) {
        setAiData(res.data.data);
        setMessage({ text: 'AI extraction complete! Review the results below and apply what you like.', type: 'success' });
      }
    } catch (error) {
      setMessage({
        text: error.response?.data?.message || 'AI extraction failed. Please try again.',
        type: 'error'
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Apply AI data to form fields
  const applyAiData = () => {
    if (!aiData) return;
    setFormData(prev => ({
      ...prev,
      skills: aiData.skills?.join(', ') || prev.skills,
      bio: aiData.professionalSummary || prev.bio,
    }));
    setMessage({ text: 'AI data applied to your profile! You can edit before saving.', type: 'success' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      // Add AI fields if they exist
      if (aiData) {
        data.append('professionalSummary', aiData.professionalSummary || '');
        data.append('experienceHighlights', JSON.stringify(aiData.experienceHighlights || []));
        data.append('technologyTags', JSON.stringify(aiData.technologyTags || []));
      }
      
      if (files.resume) data.append('resume', files.resume);
      if (files.profilePicture) data.append('profilePicture', files.profilePicture);

      const res = await api.post('/mentors/profile', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (res.data.success) {
        setMessage({ text: 'Profile saved successfully!', type: 'success' });
        // Update resumeUrl from response
        if (res.data.data?.resumeUrl) {
          setResumeUrl(res.data.data.resumeUrl);
        }
      }
    } catch (error) {
      setMessage({ 
        text: error.response?.data?.message || 'Failed to save profile', 
        type: 'error' 
      });
    } finally {
      setSaving(false);
      window.scrollTo(0, 0);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div></div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Main Profile Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Mentor Profile</h2>
            <p className="text-sm text-gray-500 mt-1">Complete your profile to start receiving booking requests.</p>
          </div>
          <button
            type="button"
            onClick={handleAiExtract}
            disabled={aiLoading}
            className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-sm disabled:opacity-50 transition-all"
          >
            {aiLoading ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                AI Enhance
              </>
            )}
          </button>
        </div>

        <div className="p-6">
          {message.text && (
            <div className={`p-4 mb-6 rounded-md ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Picture */}
            <div className="flex items-center space-x-6">
              <div className="shrink-0">
                {previewImage ? (
                  <img className="h-24 w-24 object-cover rounded-full border border-gray-200" src={previewImage} alt="Profile" />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500">
                    <Upload size={32} />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Profile Photo</label>
                <div className="mt-1 flex items-center">
                  <input
                    type="file"
                    name="profilePicture"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700">Bio</label>
                <textarea
                  name="bio"
                  rows="3"
                  value={formData.bio}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="Tell students about yourself..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Skills (comma separated)</label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="React, Node.js, Python"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Experience (Years)</label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Languages (comma separated)</label>
                <input
                  type="text"
                  name="languages"
                  value={formData.languages}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Hourly Price ($)</label>
                <input
                  type="number"
                  name="hourlyPrice"
                  value={formData.hourlyPrice}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700">Availability (comma separated)</label>
                <input
                  type="text"
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="Mon 10AM-12PM, Wed 2PM-5PM"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700">LinkedIn URL</label>
                <input
                  type="url"
                  name="linkedinUrl"
                  value={formData.linkedinUrl}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700">Resume/CV</label>
                <div className="mt-1 flex items-center">
                  <input
                    type="file"
                    name="resume"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100 border border-gray-200 rounded-md"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">PDF, DOC, DOCX up to 5MB. Upload your resume then click AI Enhance to auto-populate your profile.</p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {saving ? 'Saving...' : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* AI Results Panel */}
      {aiData && (
        <div className="bg-white rounded-xl shadow-sm border border-purple-200 overflow-hidden">
          <div className="border-b border-purple-100 bg-gradient-to-r from-purple-50 to-indigo-50 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center">
              <Sparkles className="h-5 w-5 text-purple-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-800">AI-Extracted Profile Data</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyAiData}
                className="inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 shadow-sm"
              >
                Apply to Profile
              </button>
              <button
                type="button"
                onClick={() => setAiData(null)}
                className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Professional Summary */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Professional Summary</label>
              <textarea
                rows="3"
                value={aiData.professionalSummary}
                onChange={(e) => setAiData({ ...aiData, professionalSummary: e.target.value })}
                className="block w-full rounded-md border-gray-300 border px-3 py-2 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Extracted Skills</label>
              <div className="flex flex-wrap gap-2">
                {aiData.skills?.map((skill, idx) => (
                  <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-50 text-purple-700 border border-purple-200">
                    {skill}
                    <button
                      type="button"
                      onClick={() => setAiData({ ...aiData, skills: aiData.skills.filter((_, i) => i !== idx) })}
                      className="ml-1.5 text-purple-400 hover:text-purple-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Experience Highlights */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Experience Highlights</label>
              <ul className="space-y-2">
                {aiData.experienceHighlights?.map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-md">
                    <span className="mt-0.5 text-indigo-500 font-bold">•</span>
                    <input
                      type="text"
                      value={highlight}
                      onChange={(e) => {
                        const newHighlights = [...aiData.experienceHighlights];
                        newHighlights[idx] = e.target.value;
                        setAiData({ ...aiData, experienceHighlights: newHighlights });
                      }}
                      className="flex-1 bg-transparent border-none focus:ring-0 text-sm p-0"
                    />
                    <button
                      type="button"
                      onClick={() => setAiData({ ...aiData, experienceHighlights: aiData.experienceHighlights.filter((_, i) => i !== idx) })}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technology Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Technology Tags</label>
              <div className="flex flex-wrap gap-2">
                {aiData.technologyTags?.map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {tag}
                    <button
                      type="button"
                      onClick={() => setAiData({ ...aiData, technologyTags: aiData.technologyTags.filter((_, i) => i !== idx) })}
                      className="ml-1.5 text-indigo-400 hover:text-indigo-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileEditor;

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MapPin, Upload, Send, CheckCircle, Camera, X } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';
import { issueTypes } from '../data/mockData';
import RealTimeMap from '../components/RealTimeMap';

const ReportPage = () => {
  const navigate = useNavigate();
  const { addIssue } = useIssues();
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    type: '',
    customTypeLabel: '',
    description: '',
    location: { lat: 19.076, lng: 72.877, address: 'MG Road, Mumbai' },
    imageUrl: null,
  });

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData({ ...formData, imageUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData({ ...formData, imageUrl: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    if (formData.type && formData.description) {
      addIssue(formData, {
        id: user?.id,
        name: user?.name || user?.username || 'Citizen',
        email: user?.email || null,
      });
      setStep(4);
      setTimeout(() => navigate('/citizen/home'), 2000);
    }
  };

  if (step === 4) {
    return (
      <div className="container mx-auto px-4 py-12">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="max-w-2xl mx-auto text-center">
          <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ duration: 1 }} className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-16 h-16 text-white" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-4">Issue Reported Successfully! 🎉</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">+100 points earned!</p>
          <p className="text-gray-500">Redirecting to dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-gradient">Report Civic Issue</h1>
      
      <div className="max-w-3xl mx-auto">
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold mb-6">Select Issue Type</h2>
            <div className="grid grid-cols-2 gap-4">
              {issueTypes.map((type) => (
                <motion.div key={type.id} whileHover={{ scale: 1.05 }} onClick={() => { setFormData({ ...formData, type: type.id }); setStep(2); }}
                  className={`glass-card p-8 rounded-2xl cursor-pointer ${formData.type === type.id ? 'ring-4 ring-primary' : ''}`}>
                  <div className={`w-16 h-16 ${type.color} rounded-xl flex items-center justify-center text-3xl mb-3`}>{type.icon}</div>
                  <h3 className="font-bold text-lg">{type.label}</h3>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold mb-6">Describe the Issue</h2>
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field min-h-[200px] mb-6" placeholder="Provide detailed description..." />

            {formData.type === 'other' && (
              <div className="mb-6">
                <label className="block font-semibold mb-2">Custom Report Title</label>
                <input value={formData.customTypeLabel} onChange={(e) => setFormData({ ...formData, customTypeLabel: e.target.value })} className="input-field" placeholder="E.g. Illegal construction, Noise pollution" />
              </div>
            )}

            <div className="mb-6">
              <label className="block font-semibold mb-4">📸 Attach Image (Optional)</label>
              
              {imagePreview ? (
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="mb-4">
                  <div className="relative inline-block">
                    <img src={imagePreview} alt="Preview" className="max-h-60 rounded-xl shadow-lg" />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 btn-outline flex items-center justify-center gap-2 w-full"
                  >
                    <Camera className="w-5 h-5" />
                    Change Image
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-primary/50 rounded-2xl p-8 hover:border-primary hover:bg-primary/5 transition-all text-center"
                >
                  <div className="flex flex-col items-center gap-3">
                    <Camera className="w-12 h-12 text-primary" />
                    <div>
                      <p className="font-semibold text-lg">Capture or Upload Image</p>
                      <p className="text-sm text-gray-500">📱 Mobile: Opens Camera</p>
                      <p className="text-sm text-gray-500">💻 Desktop: Opens File Picker</p>
                    </div>
                  </div>
                </motion.button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="btn-outline flex-1">Back</button>
              <button onClick={() => setStep(3)} disabled={!formData.description} className="btn-primary flex-1">Continue</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold mb-6">Review & Submit</h2>
            <div className="glass-card p-6 rounded-2xl mb-6">
              <p className="font-semibold mb-2">Issue Type:</p>
              <p className="text-gray-600 dark:text-gray-400 mb-4">{formData.type === 'other' ? (formData.customTypeLabel || 'Custom Report') : formData.type.toUpperCase()}</p>
              <p className="font-semibold mb-2">Description:</p>
              <p className="text-gray-600 dark:text-gray-400 mb-4">{formData.description}</p>
              <p className="font-semibold mb-2">Location:</p>
              <p className="text-gray-600 dark:text-gray-400">📍 {formData.location.address}</p>
            </div>
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Select Location on Map</h3>
              <div className="flex items-center gap-3 mb-3">
                <button
                  disabled={loadingLocation}
                  onClick={() => {
                    setLoadingLocation(true);
                    setLocationError('');

                    if (!navigator.geolocation) {
                      setLocationError('Geolocation not supported by your browser');
                      setLoadingLocation(false);
                      return;
                    }

                    navigator.geolocation.getCurrentPosition(
                      async (pos) => {
                        try {
                          const lat = pos.coords.latitude;
                          const lng = pos.coords.longitude;
                          console.log('Location fetched:', lat, lng);

                          const res = await fetch(
                            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
                            { timeout: 5000 }
                          );

                          if (!res.ok) throw new Error('Failed to fetch address');

                          const data = await res.json();
                          const address = data?.display_name || `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;
                          
                          setFormData({ ...formData, location: { lat, lng, address } });
                          setLocationError('');
                          console.log('Address resolved:', address);
                        } catch (err) {
                          console.error('Reverse geocoding error:', err);
                          const lat = pos.coords.latitude;
                          const lng = pos.coords.longitude;
                          setFormData({ 
                            ...formData, 
                            location: { lat, lng, address: `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}` } 
                          });
                          setLocationError('Address lookup failed, but location was set');
                        } finally {
                          setLoadingLocation(false);
                        }
                      },
                      (err) => {
                        console.error('Geolocation error:', err);
                        let message = 'Unable to retrieve location';
                        if (err.code === 1) message = 'Permission denied. Please allow location access in browser settings.';
                        if (err.code === 2) message = 'Position unavailable. Check your network.';
                        if (err.code === 3) message = 'Request timeout. Please try again.';
                        
                        setLocationError(message);
                        setLoadingLocation(false);
                      },
                      { timeout: 10000, enableHighAccuracy: true }
                    );
                  }}
                  className={`${loadingLocation ? 'btn-outline opacity-50 cursor-not-allowed' : 'btn-outline'}`}>
                  {loadingLocation ? 'Getting location...' : 'Use current location'}
                </button>
                <div className="text-sm text-gray-500">Or click on the map below to pick a location.</div>
              </div>
              {locationError && (
                <div className="mb-3 p-3 bg-red-100 text-red-700 rounded-lg text-sm dark:bg-red-900/30 dark:text-red-400">
                  {locationError}
                </div>
              )}

              <RealTimeMap
                center={[formData.location.lat, formData.location.lng]}
                markers={[]}
                selectedLocation={formData.location}
                onLocationSelect={(loc) => setFormData({ ...formData, location: loc })}
                height="300px"
              />
              <p className="text-sm text-gray-500 mt-2">Click on the map to set the issue location.</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(2)} className="btn-outline flex-1">Back</button>
              <button onClick={handleSubmit} className="btn-success flex-1 flex items-center justify-center gap-2">
                <Send className="w-5 h-5" />Submit Report
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ReportPage;

import React, { useState, useEffect } from 'react';
import { Leaf, MapPin, Plus, Trash2, Save, Navigation, TreeDeciduous } from 'lucide-react';

export default function FloraCarbonApp() {
  const [activeTab, setActiveTab] = useState('flora');
  const [floraData, setFloraData] = useState([]);
  const [locations, setLocations] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  
  // Flora form state
  const [plantName, setPlantName] = useState('');
  const [plantType, setPlantType] = useState('');
  const [carbonOffset, setCarbonOffset] = useState('');
  
  // Location form state
  const [locationName, setLocationName] = useState('');
  const [carbonLevel, setCarbonLevel] = useState('');

  useEffect(() => {
    loadData();
    getCurrentLocation();
  }, []);

  const loadData = async () => {
    try {
      const floraResult = await window.storage.get('flora-data');
      const locResult = await window.storage.get('location-data');
      
      if (floraResult?.value) {
        setFloraData(JSON.parse(floraResult.value));
      }
      if (locResult?.value) {
        setLocations(JSON.parse(locResult.value));
      }
    } catch (error) {
      console.log('No existing data found');
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.log('Location access denied');
        }
      );
    }
  };

  const addFlora = async () => {
    if (!plantName || !plantType || !carbonOffset) return;
    
    const newPlant = {
      id: Date.now(),
      name: plantName,
      type: plantType,
      carbonOffset: parseFloat(carbonOffset),
      dateAdded: new Date().toLocaleDateString()
    };
    
    const updated = [...floraData, newPlant];
    setFloraData(updated);
    
    try {
      await window.storage.set('flora-data', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save:', error);
    }
    
    setPlantName('');
    setPlantType('');
    setCarbonOffset('');
  };

  const deleteFlora = async (id) => {
    const updated = floraData.filter(plant => plant.id !== id);
    setFloraData(updated);
    
    try {
      await window.storage.set('flora-data', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const addLocation = async () => {
    if (!locationName || !carbonLevel || !currentLocation) return;
    
    const newLocation = {
      id: Date.now(),
      name: locationName,
      carbonLevel: parseFloat(carbonLevel),
      coordinates: currentLocation,
      timestamp: new Date().toLocaleString()
    };
    
    const updated = [...locations, newLocation];
    setLocations(updated);
    
    try {
      await window.storage.set('location-data', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save:', error);
    }
    
    setLocationName('');
    setCarbonLevel('');
  };

  const deleteLocation = async (id) => {
    const updated = locations.filter(loc => loc.id !== id);
    setLocations(updated);
    
    try {
      await window.storage.set('location-data', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const totalCarbonOffset = floraData.reduce((sum, plant) => sum + plant.carbonOffset, 0);
  const avgCarbonLevel = locations.length > 0 
    ? locations.reduce((sum, loc) => sum + loc.carbonLevel, 0) / locations.length 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 shadow-lg">
        <div className="flex items-center justify-center gap-2 mb-4">
          <TreeDeciduous className="w-8 h-8" />
          <h1 className="text-2xl font-bold">Flora Carbon Tracker</h1>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('flora')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
              activeTab === 'flora'
                ? 'bg-white text-green-600 shadow-md'
                : 'bg-green-500 text-white hover:bg-green-400'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Leaf className="w-5 h-5" />
              <span>Flora Data</span>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('location')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
              activeTab === 'location'
                ? 'bg-white text-green-600 shadow-md'
                : 'bg-green-500 text-white hover:bg-green-400'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <MapPin className="w-5 h-5" />
              <span>Location</span>
            </div>
          </button>
        </div>
      </div>

      <div className="p-4 max-w-4xl mx-auto">
        {/* Flora Data Tab */}
        {activeTab === 'flora' && (
          <div className="space-y-4">
            {/* Stats Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-2">Total Carbon Offset</h2>
              <p className="text-3xl font-bold text-green-600">{totalCarbonOffset.toFixed(2)} kg CO₂</p>
              <p className="text-sm text-gray-500 mt-1">{floraData.length} plants registered</p>
            </div>

            {/* Add Flora Form */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Plant
              </h2>
              
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Plant Name"
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                />
                
                <select
                  value={plantType}
                  onChange={(e) => setPlantType(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                >
                  <option value="">Select Type</option>
                  <option value="tree">Tree</option>
                  <option value="shrub">Shrub</option>
                  <option value="grass">Grass</option>
                  <option value="flower">Flower</option>
                  <option value="crop">Crop</option>
                </select>
                
                <input
                  type="number"
                  placeholder="Carbon Offset (kg CO₂/year)"
                  value={carbonOffset}
                  onChange={(e) => setCarbonOffset(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  step="0.1"
                />
                
                <button
                  onClick={addFlora}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Save Plant
                </button>
              </div>
            </div>

            {/* Flora List */}
            <div className="space-y-3">
              {floraData.map((plant) => (
                <div key={plant.id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-800">{plant.name}</h3>
                      <p className="text-sm text-gray-600 capitalize">{plant.type}</p>
                      <p className="text-green-600 font-semibold mt-1">
                        {plant.carbonOffset} kg CO₂/year
                      </p>
                      <p className="text-xs text-gray-400 mt-1">Added: {plant.dateAdded}</p>
                    </div>
                    <button
                      onClick={() => deleteFlora(plant.id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
              
              {floraData.length === 0 && (
                <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
                  <Leaf className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No plants added yet. Start tracking your flora!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Location Tab */}
        {activeTab === 'location' && (
          <div className="space-y-4">
            {/* Stats Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-2">Average Carbon Level</h2>
              <p className="text-3xl font-bold text-blue-600">{avgCarbonLevel.toFixed(2)} ppm</p>
              <p className="text-sm text-gray-500 mt-1">{locations.length} locations tracked</p>
            </div>

            {/* Current Location */}
            {currentLocation && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-blue-700 mb-2">
                  <Navigation className="w-5 h-5" />
                  <span className="font-semibold">Current Location</span>
                </div>
                <p className="text-sm text-gray-600">
                  Lat: {currentLocation.lat.toFixed(6)}, Lng: {currentLocation.lng.toFixed(6)}
                </p>
              </div>
            )}

            {/* Add Location Form */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Record Carbon Level
              </h2>
              
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Location Name"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
                
                <input
                  type="number"
                  placeholder="Carbon Level (ppm)"
                  value={carbonLevel}
                  onChange={(e) => setCarbonLevel(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  step="0.1"
                />
                
                <button
                  onClick={addLocation}
                  disabled={!currentLocation}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <Save className="w-5 h-5" />
                  Save Location Data
                </button>
                
                {!currentLocation && (
                  <p className="text-sm text-red-500 text-center">
                    Please enable location access to save data
                  </p>
                )}
              </div>
            </div>

            {/* Location List */}
            <div className="space-y-3">
              {locations.map((loc) => (
                <div key={loc.id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-800">{loc.name}</h3>
                      <p className="text-blue-600 font-semibold mt-1">
                        {loc.carbonLevel} ppm CO₂
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        📍 {loc.coordinates.lat.toFixed(4)}, {loc.coordinates.lng.toFixed(4)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{loc.timestamp}</p>
                    </div>
                    <button
                      onClick={() => deleteLocation(loc.id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
              
              {locations.length === 0 && (
                <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No locations recorded yet. Start tracking carbon levels!</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
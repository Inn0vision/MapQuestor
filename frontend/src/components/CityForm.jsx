import React, { useState } from 'react';

const CityForm = ({ onSubmit, loading }) => {
  const [cityInput, setCityInput] = useState('');
  const [cities, setCities] = useState([]);
  const [mode, setMode] = useState('traditional'); // 'traditional' or 'source-destination'
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');

  const sampleCities = [
    ['Mumbai', 'Delhi', 'Bangalore', 'Chennai'],
    ['New York', 'Los Angeles', 'Chicago', 'Houston'],
    ['London', 'Paris', 'Berlin', 'Rome'],
    ['Tokyo', 'Seoul', 'Beijing', 'Singapore']
  ];

  const handleAddCity = () => {
    const trimmedCity = cityInput.trim();
    if (trimmedCity && !cities.includes(trimmedCity)) {
      setCities([...cities, trimmedCity]);
      setCityInput('');
    }
  };

  const handleRemoveCity = (cityToRemove) => {
    setCities(cities.filter(city => city !== cityToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cities.length >= 2) {
      const requestData = { cities };
      
      if (mode === 'source-destination') {
        if (source) requestData.source = source;
        if (destination) requestData.destination = destination;
      }
      
      onSubmit(requestData);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCity();
    }
  };

  const loadSampleCities = (sampleSet) => {
    setCities(sampleSet);
    setCityInput('');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Configure TSP Problem</h2>
      
      {/* Mode Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-700 mb-3">Problem Type</h3>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              value="traditional"
              checked={mode === 'traditional'}
              onChange={(e) => setMode(e.target.value)}
              className="mr-2"
              disabled={loading}
            />
            <span className="text-sm">Traditional TSP (Round trip)</span>
          </label>
       </div>
        <p className="text-xs text-gray-600 mt-1">
          {mode === 'traditional' 
            ? 'Visit all cities and return to starting point'
            : 'Find optimal path from source to destination visiting all cities'
          }
        </p>
      </div>
      
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter city name (e.g., Mumbai, New York, London)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
          />
          <button
            type="button"
            onClick={handleAddCity}
            disabled={!cityInput.trim() || loading}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            Add City
          </button>
        </div>

        {cities.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700">
              Cities to visit ({cities.length}):
            </h3>
            <div className="flex flex-wrap gap-2">
              {cities.map((city, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                >
                  {city}
                  <button
                    type="button"
                    onClick={() => handleRemoveCity(city)}
                    disabled={loading}
                    className="ml-2 text-primary-600 hover:text-primary-800 disabled:text-gray-400"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Source and Destination Selection */}
        {mode === 'source-destination' && cities.length > 0 && (
          <div className="bg-blue-50 p-4 rounded-lg space-y-3">
            <h3 className="text-sm font-medium text-blue-900">Select Source & Destination</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-blue-700 mb-1">
                  Source City (Starting point)
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-blue-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value="">Auto (any city)</option>
                  {cities.map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-blue-700 mb-1">
                  Destination City (Ending point)
                </label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-blue-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value="">Auto (any city)</option>
                  {cities.map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>
            {source && destination && source === destination && (
              <p className="text-xs text-red-600">Source and destination cannot be the same city</p>
            )}
          </div>
        )}

        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Quick Start - Sample Cities:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {sampleCities.map((sampleSet, index) => (
              <button
                key={index}
                type="button"
                onClick={() => loadSampleCities(sampleSet)}
                disabled={loading}
                className="text-left p-3 text-sm border border-gray-200 rounded-md hover:bg-gray-50 hover:border-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
              >
                <div className="font-medium text-gray-800">
                  {sampleSet[0]} Area
                </div>
                <div className="text-gray-600 text-xs mt-1">
                  {sampleSet.join(', ')}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-gray-600">
            {cities.length < 2 && (
              <span>Add at least 2 cities to solve TSP</span>
            )}
            {cities.length >= 2 && cities.length <= 8 && (
              <span className="text-green-600">✓ All algorithms will run</span>
            )}
            {cities.length > 8 && cities.length <= 15 && (
              <span className="text-yellow-600">⚠ Brute force will be skipped (too slow)</span>
            )}
            {cities.length > 15 && (
              <span className="text-red-600">⚠ Only greedy algorithm will run</span>
            )}
          </div>
          
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={cities.length < 2 || loading || (mode === 'source-destination' && source && destination && source === destination)}
            className="px-8 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? 'Solving...' : `Solve ${mode === 'traditional' ? 'TSP' : 'Source-Destination'}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CityForm;

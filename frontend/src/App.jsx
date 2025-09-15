import React, { useState } from 'react';
import CityForm from './components/CityForm';
import MapView from './components/MapView';
import ResultsSection from './components/ResultsSection';
import 'leaflet/dist/leaflet.css';

function App() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTSPSolve = async (requestData) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('http://localhost:8000/tsp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message || 'Failed to solve TSP');
      console.error('Error solving TSP:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Traveling Salesman Problem Solver
          </h1>
          <p className="text-lg text-gray-600">
            Compare three algorithms with traditional TSP or source-destination routing
          </p>
        </header>

        <div className="max-w-6xl mx-auto">
          <CityForm onSubmit={handleTSPSolve} loading={loading} />
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">Error: {error}</p>
            </div>
          )}

          {loading && (
            <div className="mt-6 flex justify-center items-center">
              <div className="loading-spinner"></div>
              <span className="ml-3 text-gray-600">Solving TSP...</span>
            </div>
          )}

          {results && !loading && (
            <div className="mt-8 space-y-8">
              <MapView results={results} />
              <ResultsSection results={results} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

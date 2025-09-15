import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapView = ({ results }) => {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('all');
  const [mapCenter, setMapCenter] = useState([0, 0]);
  const [mapZoom, setMapZoom] = useState(2);

  const algorithmColors = {
    brute_force: '#ef4444',      // Red
    dynamic_programming: '#3b82f6', // Blue  
    greedy: '#10b981'             // Green
  };

  const algorithmNames = {
    brute_force: 'Brute Force',
    dynamic_programming: 'Dynamic Programming',
    greedy: 'Greedy'
  };

  useEffect(() => {
    if (results && results.cities && results.cities.length > 0) {
      // Calculate center and zoom based on city coordinates
      const lats = results.cities.map(city => city.lat);
      const lons = results.cities.map(city => city.lon);
      
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLon = (Math.min(...lons) + Math.max(...lons)) / 2;
      
      setMapCenter([centerLat, centerLon]);
      
      // Calculate appropriate zoom level
      const latRange = Math.max(...lats) - Math.min(...lats);
      const lonRange = Math.max(...lons) - Math.min(...lons);
      const maxRange = Math.max(latRange, lonRange);
      
      let zoom = 10;
      if (maxRange > 10) zoom = 4;
      else if (maxRange > 5) zoom = 5;
      else if (maxRange > 2) zoom = 6;
      else if (maxRange > 1) zoom = 7;
      else if (maxRange > 0.5) zoom = 8;
      else zoom = 9;
      
      setMapZoom(zoom);
    }
  }, [results]);

  const getPathCoordinates = (path, cities) => {
    return path.map(cityIndex => [
      cities[cityIndex].lat,
      cities[cityIndex].lon
    ]);
  };

  const renderPath = (algorithmKey, result, cities) => {
    if (!result.path || result.path.length < 2) return null;
    
    const coordinates = getPathCoordinates(result.path, cities);
    // Add return to start for complete cycle
    if (coordinates.length > 0) {
      coordinates.push(coordinates[0]);
    }

    return (
      <Polyline
        key={algorithmKey}
        positions={coordinates}
        color={algorithmColors[algorithmKey]}
        weight={3}
        opacity={0.8}
        dashArray={algorithmKey === 'greedy' ? '10, 5' : undefined}
      />
    );
  };

  if (!results || !results.cities || results.cities.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Map Visualization</h2>
        <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
          <p className="text-gray-500">Submit cities to see the TSP solution on the map</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-gray-800">Map Visualization</h2>
        
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Show paths:</label>
          <select
            value={selectedAlgorithm}
            onChange={(e) => setSelectedAlgorithm(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Algorithms</option>
            {Object.entries(results.results).map(([key, result]) => (
              <option key={key} value={key}>
                {algorithmNames[key]} ({result.distance?.toFixed(1)} km)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          className="h-96 w-full rounded-lg z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Render city markers */}
          {results.cities.map((city, index) => (
            <Marker
              key={index}
              position={[city.lat, city.lon]}
            >
              <Popup>
                <div className="text-center">
                  <strong>{city.name}</strong><br />
                  <small>City #{index}</small><br />
                  <small>{city.lat.toFixed(4)}, {city.lon.toFixed(4)}</small>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Render paths based on selection */}
          {selectedAlgorithm === 'all' 
            ? Object.entries(results.results).map(([algorithmKey, result]) =>
                renderPath(algorithmKey, result, results.cities)
              )
            : renderPath(selectedAlgorithm, results.results[selectedAlgorithm], results.cities)
          }
        </MapContainer>

        {/* Legend */}
        <div className="absolute top-4 right-4 path-legend z-10">
          <h4 className="text-sm font-semibold text-gray-800 mb-2">Path Legend</h4>
          {selectedAlgorithm === 'all' ? (
            <div className="space-y-1">
              {Object.entries(results.results).map(([algorithmKey, result]) => (
                <div key={algorithmKey} className="flex items-center text-xs">
                  <div 
                    className="w-4 h-0.5 mr-2"
                    style={{ 
                      backgroundColor: algorithmColors[algorithmKey],
                      borderStyle: algorithmKey === 'greedy' ? 'dashed' : 'solid',
                      borderWidth: algorithmKey === 'greedy' ? '1px 0' : '0'
                    }}
                  ></div>
                  <span className="text-gray-700">
                    {algorithmNames[algorithmKey]} ({result.distance?.toFixed(1)} km)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center text-xs">
              <div 
                className="w-4 h-0.5 mr-2"
                style={{ 
                  backgroundColor: algorithmColors[selectedAlgorithm],
                  borderStyle: selectedAlgorithm === 'greedy' ? 'dashed' : 'solid',
                  borderWidth: selectedAlgorithm === 'greedy' ? '1px 0' : '0'
                }}
              ></div>
              <span className="text-gray-700">
                {algorithmNames[selectedAlgorithm]} ({results.results[selectedAlgorithm]?.distance?.toFixed(1)} km)
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        <p><strong>Note:</strong> Paths show the order of city visits. Solid lines for optimal algorithms, dashed line for greedy heuristic.</p>
      </div>
    </div>
  );
};

export default MapView;
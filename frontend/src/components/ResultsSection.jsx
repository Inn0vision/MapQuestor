import React, { useState } from 'react';

const ResultsSection = ({ results }) => {
  const [expandedAlgorithm, setExpandedAlgorithm] = useState(null);

  const algorithmColors = {
    brute_force: 'border-red-200 bg-red-50',
    dynamic_programming: 'border-blue-200 bg-blue-50',
    greedy: 'border-green-200 bg-green-50'
  };

  const algorithmTextColors = {
    brute_force: 'text-red-800',
    dynamic_programming: 'text-blue-800', 
    greedy: 'text-green-800'
  };

  const formatPath = (path, cities) => {
    if (!path || path.length === 0) return 'No path found';
    
    return path.map(cityIndex => cities[cityIndex]?.name || `City ${cityIndex}`).join(' → ');
  };

  const formatTime = (seconds) => {
    if (seconds < 0.001) return '<1ms';
    if (seconds < 1) return `${(seconds * 1000).toFixed(2)}ms`;
    return `${seconds.toFixed(3)}s`;
  };

  const getComplexityInfo = (algorithmKey) => {
    const complexities = {
      brute_force: {
        time: 'O(n!)',
        space: 'O(1)',
        description: 'Tries all possible permutations to find the optimal solution'
      },
      dynamic_programming: {
        time: 'O(n²×2ⁿ)',
        space: 'O(n×2ⁿ)',
        description: 'Uses Held-Karp algorithm with bitmask DP for optimal solution'
      },
      greedy: {
        time: 'O(n²)',
        space: 'O(n)',
        description: 'Nearest neighbor heuristic - fast but not always optimal'
      }
    };
    return complexities[algorithmKey];
  };

  const getBestAlgorithm = () => {
    let bestAlgorithm = null;
    let bestDistance = Infinity;
    
    Object.entries(results.results).forEach(([key, result]) => {
      if (result.distance < bestDistance && result.path.length > 0) {
        bestDistance = result.distance;
        bestAlgorithm = key;
      }
    });
    
    return bestAlgorithm;
  };

  const toggleExpanded = (algorithmKey) => {
    setExpandedAlgorithm(expandedAlgorithm === algorithmKey ? null : algorithmKey);
  };

  if (!results || !results.results) {
    return null;
  }

  const bestAlgorithm = getBestAlgorithm();

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Algorithm Results</h2>
      
      {/* Summary Statistics */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="text-lg font-medium text-gray-800 mb-3">Problem Configuration</h3>
        
        {/* Show source/destination info if applicable */}
        {(results.source_index !== null || results.destination_index !== null) && (
          <div className="bg-blue-100 rounded-lg p-3 mb-4">
            <h4 className="font-medium text-blue-900 mb-2">Source-Destination Mode</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              {results.source_index !== null && (
                <div>
                  <span className="text-blue-700 font-medium">Source: </span>
                  <span className="text-blue-900">{results.cities[results.source_index]?.name}</span>
                </div>
              )}
              {results.destination_index !== null && (
                <div>
                  <span className="text-blue-700 font-medium">Destination: </span>
                  <span className="text-blue-900">{results.cities[results.destination_index]?.name}</span>
                </div>
              )}
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {results.cities.length}
            </div>
            <div className="text-sm text-gray-600">Cities</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {results.results[bestAlgorithm]?.distance.toFixed(1) || 'N/A'}
            </div>
            <div className="text-sm text-gray-600">Best Distance (km)</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {Object.keys(results.results).length}
            </div>
            <div className="text-sm text-gray-600">Algorithms Tested</div>
          </div>
        </div>
      </div>

      {/* Algorithm Results */}
      <div className="space-y-4">
        {Object.entries(results.results).map(([algorithmKey, result]) => {
          const isExpanded = expandedAlgorithm === algorithmKey;
          const isBest = algorithmKey === bestAlgorithm;
          const complexity = getComplexityInfo(algorithmKey);
          
          return (
            <div
              key={algorithmKey}
              className={`algorithm-result ${algorithmColors[algorithmKey]} ${isBest ? 'ring-2 ring-yellow-400' : ''}`}
            >
              <div 
                className="cursor-pointer"
                onClick={() => toggleExpanded(algorithmKey)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className={`text-lg font-semibold ${algorithmTextColors[algorithmKey]}`}>
                        {result.algorithm}
                      </h3>
                      {isBest && (
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                          ✓ Best Result
                        </span>
                      )}
                      {result.note && (
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                          {result.note}
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Distance:</span>
                        <div className={`font-mono ${algorithmTextColors[algorithmKey]}`}>
                          {result.distance === Infinity ? 'N/A' : `${result.distance.toFixed(2)} km`}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Time:</span>
                        <div className="font-mono text-gray-600">
                          {formatTime(result.execution_time)}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Time Complexity:</span>
                        <div className="font-mono text-gray-600">
                          {complexity.time}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Space Complexity:</span>
                        <div className="font-mono text-gray-600">
                          {complexity.space}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button className={`ml-4 text-xl ${algorithmTextColors[algorithmKey]} hover:opacity-70`}>
                    {isExpanded ? '−' : '+'}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-gray-700 mb-1">Algorithm Description:</h4>
                      <p className="text-sm text-gray-600">{complexity.description}</p>
                    </div>
                    
                     {result.path.length > 0 && (
                       <div>
                         <h4 className="font-medium text-gray-700 mb-1">Optimal Path:</h4>
                         <div className="text-sm bg-white p-3 rounded border font-mono">
                           {formatPath(result.path, results.cities)}
                           {/* Only show return to start for traditional TSP */}
                           {results.source_index === null && results.destination_index === null && 
                            result.path.length > 0 && ` → ${results.cities[result.path[0]]?.name}`}
                         </div>
                         <div className="text-xs text-gray-500 mt-1">
                           {results.source_index !== null || results.destination_index !== null 
                             ? 'Source-to-destination path visiting all cities'
                             : 'Path includes return to starting city'
                           }
                         </div>
                       </div>
                     )}
                    
                    {result.path.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-700 mb-1">City Sequence:</h4>
                        <div className="flex flex-wrap gap-2">
                          {result.path.map((cityIndex, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-white rounded border"
                            >
                              {index + 1}. {results.cities[cityIndex]?.name || `City ${cityIndex}`}
                            </span>
                           ))}
                           {/* Only show return arrow for traditional TSP */}
                           {results.source_index === null && results.destination_index === null && (
                             <span className="px-2 py-1 text-xs bg-gray-100 rounded border border-dashed">
                               → Back to start
                             </span>
                           )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Performance Comparison */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-800 mb-3">Performance Comparison</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="text-left text-sm font-medium text-gray-700">
                <th className="pb-2">Algorithm</th>
                <th className="pb-2">Distance (km)</th>
                <th className="pb-2">Execution Time</th>
                <th className="pb-2">Optimality</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {Object.entries(results.results)
                .sort(([,a], [,b]) => a.distance - b.distance)
                .map(([algorithmKey, result]) => (
                  <tr key={algorithmKey} className="border-t border-gray-200">
                    <td className="py-2 font-medium">{result.algorithm}</td>
                    <td className="py-2 font-mono">
                      {result.distance === Infinity ? 'N/A' : result.distance.toFixed(2)}
                    </td>
                    <td className="py-2 font-mono">{formatTime(result.execution_time)}</td>
                    <td className="py-2">
                      {algorithmKey === bestAlgorithm ? (
                        <span className="text-green-600 font-medium">✓ Optimal</span>
                      ) : algorithmKey === 'greedy' ? (
                        <span className="text-yellow-600">Heuristic</span>
                      ) : (
                        <span className="text-gray-500">Sub-optimal</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ResultsSection;
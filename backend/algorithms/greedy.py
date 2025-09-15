import time
from typing import List, Dict, Any, Optional

def solve_tsp_greedy(distance_matrix: List[List[float]], source: Optional[int] = None, destination: Optional[int] = None) -> Dict[str, Any]:
    """
    Solve TSP using greedy nearest neighbor approach with optional source and destination.
    
    This algorithm starts from the source city and always moves to the nearest unvisited city.
    Time Complexity: O(n^2)
    Space Complexity: O(n)
    
    Note: This is a heuristic algorithm and doesn't guarantee optimal solution,
    but it's fast and provides a reasonable approximation.
    
    Args:
        distance_matrix: 2D list where distance_matrix[i][j] is distance between city i and j
        source: Optional starting city index (default: 0)
        destination: Optional ending city index (default: return to source)
    
    Returns:
        Dictionary containing the path, distance, and execution time
    """
    start_time = time.time()
    
    n = len(distance_matrix)
    if n < 2:
        return {
            "path": list(range(n)),
            "distance": 0.0,
            "execution_time": time.time() - start_time
        }
    
    # Set default source if not specified
    if source is None:
        source = 0
    
    # Validate indices
    if source >= n or source < 0:
        raise ValueError(f"Source index {source} is out of range")
    if destination is not None and (destination >= n or destination < 0):
        raise ValueError(f"Destination index {destination} is out of range")
    
    # Start from source city
    current_city = source
    visited = {source}
    path = [source]
    total_distance = 0.0
    
    # Special handling for source-destination path
    if destination is not None:
        # Visit all cities except destination first, then go to destination
        cities_to_visit = n - 1  # All except destination
        
        for _ in range(cities_to_visit - 1):  # -1 because we'll add destination at the end
            nearest_city = None
            min_distance = float('inf')
            
            # Find nearest unvisited city (excluding destination)
            for next_city in range(n):
                if next_city not in visited and next_city != destination:
                    distance = distance_matrix[current_city][next_city]
                    if distance < min_distance:
                        min_distance = distance
                        nearest_city = next_city
            
            # Move to nearest city
            if nearest_city is not None:
                visited.add(nearest_city)
                path.append(nearest_city)
                total_distance += min_distance
                current_city = nearest_city
        
        # Finally go to destination
        if destination not in visited:
            distance_to_dest = distance_matrix[current_city][destination]
            path.append(destination)
            total_distance += distance_to_dest
            
    else:
        # Traditional TSP: visit all cities using nearest neighbor
        for _ in range(n - 1):
            nearest_city = None
            min_distance = float('inf')
            
            # Find nearest unvisited city
            for next_city in range(n):
                if next_city not in visited:
                    distance = distance_matrix[current_city][next_city]
                    if distance < min_distance:
                        min_distance = distance
                        nearest_city = next_city
            
            # Move to nearest city
            if nearest_city is not None:
                visited.add(nearest_city)
                path.append(nearest_city)
                total_distance += min_distance
                current_city = nearest_city
        
        # For traditional TSP, we could return to source (commented out to match other algorithms)
        # total_distance += distance_matrix[current_city][source]
    
    execution_time = time.time() - start_time
    
    return {
        "path": path,
        "distance": total_distance,
        "execution_time": execution_time
    }

def solve_tsp_greedy_improved(distance_matrix: List[List[float]], source: Optional[int] = None, destination: Optional[int] = None) -> Dict[str, Any]:
    """
    Improved greedy TSP solver that tries starting from different cities (when no source specified)
    and returns the best result.
    
    Args:
        distance_matrix: 2D list where distance_matrix[i][j] is distance between city i and j
        source: Optional starting city index
        destination: Optional ending city index
    
    Returns:
        Dictionary containing the best path, distance, and execution time
    """
    start_time = time.time()
    
    n = len(distance_matrix)
    if n < 2:
        return {
            "path": list(range(n)),
            "distance": 0.0,
            "execution_time": time.time() - start_time
        }
    
    # If source is specified, just use regular greedy
    if source is not None:
        return solve_tsp_greedy(distance_matrix, source, destination)
    
    best_path = None
    best_distance = float('inf')
    
    # Try starting from different cities (limited for performance)
    max_starts = min(n, 5)
    
    for start_city in range(max_starts):
        try:
            result = solve_tsp_greedy(distance_matrix, start_city, destination)
            if result["distance"] < best_distance:
                best_distance = result["distance"]
                best_path = result["path"]
        except ValueError:
            continue
    
    execution_time = time.time() - start_time
    
    return {
        "path": best_path if best_path else [0],
        "distance": best_distance,
        "execution_time": execution_time
    }
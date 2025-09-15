import itertools
import time
from typing import List, Dict, Any, Optional

def solve_tsp_brute_force(distance_matrix: List[List[float]], source: Optional[int] = None, destination: Optional[int] = None) -> Dict[str, Any]:
    """
    Solve TSP using brute force approach with optional source and destination.
    
    This algorithm tries all possible permutations of cities and returns the shortest path.
    Time Complexity: O(n!)
    Space Complexity: O(1)
    
    Args:
        distance_matrix: 2D list where distance_matrix[i][j] is distance between city i and j
        source: Optional starting city index (default: 0)
        destination: Optional ending city index (default: return to source)
    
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
    
    # Set default source if not specified
    if source is None:
        source = 0
    
    # Validate indices
    if source >= n or source < 0:
        raise ValueError(f"Source index {source} is out of range")
    if destination is not None and (destination >= n or destination < 0):
        raise ValueError(f"Destination index {destination} is out of range")
    
    min_distance = float('inf')
    best_path = None
    
    if destination is None:
        # Traditional TSP: return to source
        cities = [i for i in range(n) if i != source]
        
        for perm in itertools.permutations(cities):
            current_path = [source] + list(perm) + [source]
            current_distance = calculate_path_distance(distance_matrix, current_path)
            
            if current_distance < min_distance:
                min_distance = current_distance
                best_path = current_path[:-1]  # Remove duplicate ending city
    else:
        # Source to destination TSP: visit all cities ending at destination
        cities = [i for i in range(n) if i != source and i != destination]
        
        for perm in itertools.permutations(cities):
            current_path = [source] + list(perm) + [destination]
            current_distance = calculate_path_distance(distance_matrix, current_path)
            
            if current_distance < min_distance:
                min_distance = current_distance
                best_path = current_path
    
    execution_time = time.time() - start_time
    
    return {
        "path": best_path if best_path else [source],
        "distance": min_distance,
        "execution_time": execution_time
    }

def calculate_path_distance(distance_matrix: List[List[float]], path: List[int]) -> float:
    """
    Calculate total distance for a given path.
    
    Args:
        distance_matrix: 2D distance matrix
        path: List of city indices representing the path
    
    Returns:
        Total distance of the path
    """
    if len(path) < 2:
        return 0.0
    
    total_distance = 0.0
    for i in range(len(path) - 1):
        total_distance += distance_matrix[path[i]][path[i + 1]]
    
    return total_distance
import time
from typing import List, Dict, Any, Optional

def solve_tsp_dp(distance_matrix: List[List[float]], source: Optional[int] = None, destination: Optional[int] = None) -> Dict[str, Any]:
    """
    Solve TSP using dynamic programming with bitmask approach (Held-Karp algorithm).
    
    This algorithm uses dynamic programming to find the optimal solution.
    Time Complexity: O(n^2 * 2^n)
    Space Complexity: O(n * 2^n)
    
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
    
    # dp[mask][i] = minimum cost to visit all cities in mask and end at city i
    dp = {}
    parent = {}
    
    # Initialize: starting from source, visiting only city i
    for i in range(n):
        if i == source:
            continue
        mask = (1 << i) | (1 << source)  # Set bits for source and city i
        dp[(mask, i)] = distance_matrix[source][i]
        parent[(mask, i)] = source
    
    # Fill DP table
    for mask_size in range(2, n):
        for mask in range(1, 1 << n):
            if bin(mask).count('1') != mask_size + 1:
                continue
            
            if not (mask & (1 << source)):  # Must include source
                continue
                
            for u in range(n):
                if u == source or not (mask & (1 << u)):  # u must be in mask and not source
                    continue
                    
                prev_mask = mask ^ (1 << u)  # Remove city u from mask
                min_cost = float('inf')
                best_parent = -1
                
                for v in range(n):
                    if not (prev_mask & (1 << v)) or u == v:  # v must be in prev_mask and different from u
                        continue
                    
                    cost = dp.get((prev_mask, v), float('inf')) + distance_matrix[v][u]
                    if cost < min_cost:
                        min_cost = cost
                        best_parent = v
                
                if min_cost < float('inf'):
                    dp[(mask, u)] = min_cost
                    parent[(mask, u)] = best_parent
    
    # Find the minimum cost path
    final_mask = (1 << n) - 1  # All cities visited
    min_cost = float('inf')
    last_city = -1
    
    if destination is None:
        # Traditional TSP: return to source
        for i in range(n):
            if i == source:
                continue
            cost = dp.get((final_mask, i), float('inf')) + distance_matrix[i][source]
            if cost < min_cost:
                min_cost = cost
                last_city = i
    else:
        # Source to destination TSP: end at destination
        min_cost = dp.get((final_mask, destination), float('inf'))
        last_city = destination
    
    # Reconstruct path
    path = []
    if last_city != -1 and min_cost < float('inf'):
        path = reconstruct_path(parent, final_mask, last_city, n, source)
        if destination is None:
            path.append(source)  # Return to start
        path.reverse()
    else:
        # Fallback path
        path = list(range(n))
        min_cost = calculate_fallback_distance(distance_matrix, path, source, destination)
    
    execution_time = time.time() - start_time
    
    # Remove duplicate source at end for traditional TSP
    if destination is None and len(path) > 1 and path[0] == path[-1]:
        path = path[:-1]
    
    return {
        "path": path,
        "distance": min_cost,
        "execution_time": execution_time
    }

def reconstruct_path(parent: Dict, mask: int, last_city: int, n: int, source: int) -> List[int]:
    """
    Reconstruct the optimal path from the parent table.
    
    Args:
        parent: Parent table from DP
        mask: Current mask (all cities visited)
        last_city: Last city in the path
        n: Number of cities
        source: Source city index
    
    Returns:
        List representing the optimal path
    """
    path = [last_city]
    current_mask = mask
    current_city = last_city
    
    while current_mask != ((1 << last_city) | (1 << source)):  # Until we reach the base case
        prev_city = parent.get((current_mask, current_city), -1)
        if prev_city == -1:
            break
        
        path.append(prev_city)
        current_mask ^= (1 << current_city)  # Remove current city from mask
        current_city = prev_city
    
    return path

def calculate_fallback_distance(distance_matrix: List[List[float]], path: List[int], source: Optional[int], destination: Optional[int]) -> float:
    """Calculate distance for fallback path."""
    if len(path) < 2:
        return 0.0
    
    total_distance = 0.0
    for i in range(len(path) - 1):
        total_distance += distance_matrix[path[i]][path[i + 1]]
    
    # Add return to source if traditional TSP
    if destination is None and len(path) > 0:
        total_distance += distance_matrix[path[-1]][path[0]]
    
    return total_distance
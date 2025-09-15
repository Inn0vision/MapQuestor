from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from services import LocationService
from algorithms.brute_force import solve_tsp_brute_force
from algorithms.dp import solve_tsp_dp
from algorithms.greedy import solve_tsp_greedy
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

class TSPRequest(BaseModel):
    cities: List[str]
    source: Optional[str] = None
    destination: Optional[str] = None

class TSPResponse(BaseModel):
    cities: List[Dict[str, Any]]
    distance_matrix: List[List[float]]
    results: Dict[str, Dict[str, Any]]
    source_index: Optional[int] = None
    destination_index: Optional[int] = None

@router.post("/tsp", response_model=TSPResponse)
async def solve_tsp(request: TSPRequest):
    """Solve TSP for given cities using multiple algorithms with optional source and destination"""
    try:
        if len(request.cities) < 2:
            raise HTTPException(status_code=400, detail="At least 2 cities required")
        
        if len(request.cities) > 10:
            raise HTTPException(status_code=400, detail="Maximum 10 cities allowed for performance reasons")
        
        # Initialize location service
        location_service = LocationService()
        
        # Get coordinates for all cities
        coordinates = await location_service.get_cities_coordinates(request.cities)
        
        if len(coordinates) < 2:
            raise HTTPException(status_code=400, detail="Could not find coordinates for enough cities")
        
        # Build distance matrix
        distance_matrix = await location_service.build_distance_matrix(coordinates)
        
        # Find source and destination indices if specified
        source_index = None
        destination_index = None
        
        if request.source:
            source_matches = [i for i, city in enumerate(coordinates) if request.source.lower() in city['name'].lower()]
            if source_matches:
                source_index = source_matches[0]
            else:
                raise HTTPException(status_code=400, detail=f"Source city '{request.source}' not found in the city list")
        
        if request.destination:
            dest_matches = [i for i, city in enumerate(coordinates) if request.destination.lower() in city['name'].lower()]
            if dest_matches:
                destination_index = dest_matches[0]
            else:
                raise HTTPException(status_code=400, detail=f"Destination city '{request.destination}' not found in the city list")
        
        if source_index is not None and destination_index is not None and source_index == destination_index:
            raise HTTPException(status_code=400, detail="Source and destination cannot be the same city")
        
        # Solve using all algorithms
        results = {}
        
        # Brute Force (for small number of cities)
        if len(coordinates) <= 8:
            brute_force_result = solve_tsp_brute_force(distance_matrix, source_index, destination_index)
            results["brute_force"] = {
                "algorithm": "Brute Force",
                "path": brute_force_result["path"],
                "distance": brute_force_result["distance"],
                "execution_time": brute_force_result["execution_time"]
            }
        else:
            results["brute_force"] = {
                "algorithm": "Brute Force",
                "path": [],
                "distance": float('inf'),
                "execution_time": 0,
                "note": "Skipped due to performance (>8 cities)"
            }
        
        # Dynamic Programming
        if len(coordinates) <= 15:
            dp_result = solve_tsp_dp(distance_matrix, source_index, destination_index)
            results["dynamic_programming"] = {
                "algorithm": "Dynamic Programming",
                "path": dp_result["path"],
                "distance": dp_result["distance"],
                "execution_time": dp_result["execution_time"]
            }
        else:
            results["dynamic_programming"] = {
                "algorithm": "Dynamic Programming",
                "path": [],
                "distance": float('inf'),
                "execution_time": 0,
                "note": "Skipped due to performance (>15 cities)"
            }
        
        # Greedy Algorithm
        greedy_result = solve_tsp_greedy(distance_matrix, source_index, destination_index)
        results["greedy"] = {
            "algorithm": "Greedy (Nearest Neighbor)",
            "path": greedy_result["path"],
            "distance": greedy_result["distance"],
            "execution_time": greedy_result["execution_time"]
        }
        
        return TSPResponse(
            cities=coordinates,
            distance_matrix=distance_matrix,
            results=results,
            source_index=source_index,
            destination_index=destination_index
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error solving TSP: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
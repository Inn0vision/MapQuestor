import asyncio
import aiohttp
import os
from typing import List, Dict, Tuple, Optional
import logging

logger = logging.getLogger(__name__)

class LocationService:
    def __init__(self):
        self.nominatim_base = "https://nominatim.openstreetmap.org"
        self.osrm_base = "http://router.project-osrm.org"
        
    async def get_city_coordinates(self, city_name: str) -> Optional[Dict]:
        """Get coordinates for a city using Nominatim API"""
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.nominatim_base}/search"
                params = {
                    "q": city_name,
                    "format": "json",
                    "limit": 1,
                    "addressdetails": 1
                }
                headers = {
                    "User-Agent": "TSP-Solver/1.0"
                }
                
                async with session.get(url, params=params, headers=headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data:
                            result = data[0]
                            return {
                                "name": city_name,
                                "lat": float(result["lat"]),
                                "lon": float(result["lon"]),
                                "display_name": result.get("display_name", city_name)
                            }
        except Exception as e:
            logger.error(f"Error getting coordinates for {city_name}: {e}")
            return None
    
    async def get_cities_coordinates(self, city_names: List[str]) -> List[Dict]:
        """Get coordinates for multiple cities"""
        tasks = [self.get_city_coordinates(city) for city in city_names]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        coordinates = []
        for i, result in enumerate(results):
            if isinstance(result, dict) and result:
                coordinates.append(result)
            else:
                logger.warning(f"Could not get coordinates for {city_names[i]}")
                
        return coordinates
    
    async def get_route_distance(self, start_coords: Tuple[float, float], 
                                end_coords: Tuple[float, float]) -> float:
        """Get driving distance between two coordinates using OSRM"""
        try:
            start_lon, start_lat = start_coords
            end_lon, end_lat = end_coords
            
            async with aiohttp.ClientSession() as session:
                url = f"{self.osrm_base}/route/v1/driving/{start_lon},{start_lat};{end_lon},{end_lat}"
                params = {"overview": "false"}
                
                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("routes"):
                            return data["routes"][0]["distance"] / 1000  # Convert to km
        except Exception as e:
            logger.error(f"Error getting route distance: {e}")
            
        # Fallback to haversine distance if OSRM fails
        return self._haversine_distance(start_coords, end_coords)
    
    def _haversine_distance(self, start_coords: Tuple[float, float], 
                           end_coords: Tuple[float, float]) -> float:
        """Calculate haversine distance between two points"""
        import math
        
        start_lon, start_lat = start_coords
        end_lon, end_lat = end_coords
        
        # Convert to radians
        lat1, lon1, lat2, lon2 = map(math.radians, [start_lat, start_lon, end_lat, end_lon])
        
        # Haversine formula
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.asin(math.sqrt(a))
        r = 6371  # Radius of earth in kilometers
        
        return c * r
    
    async def build_distance_matrix(self, coordinates: List[Dict]) -> List[List[float]]:
        """Build distance matrix for all cities"""
        n = len(coordinates)
        matrix = [[0.0 for _ in range(n)] for _ in range(n)]
        
        # Create tasks for all unique pairs
        tasks = []
        pairs = []
        
        for i in range(n):
            for j in range(i + 1, n):
                start_coords = (coordinates[i]["lon"], coordinates[i]["lat"])
                end_coords = (coordinates[j]["lon"], coordinates[j]["lat"])
                
                tasks.append(self.get_route_distance(start_coords, end_coords))
                pairs.append((i, j))
        
        # Execute all distance calculations
        distances = await asyncio.gather(*tasks)
        
        # Fill the matrix
        for (i, j), distance in zip(pairs, distances):
            matrix[i][j] = distance
            matrix[j][i] = distance  # Symmetric
            
        return matrix
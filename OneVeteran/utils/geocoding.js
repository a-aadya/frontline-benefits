export async function geocodeLocation(locationString) {
  if (!locationString || locationString.trim() === '') {
    return null;
  }

  try {
    const query = encodeURIComponent(locationString.trim());
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`,
      {
        headers: {
          'User-Agent': 'OneVeteran App',
        },
      }
    );

    if (!response.ok) {
      console.error('Geocoding API error:', response.status);
      return null;
    }

    const data = await response.json();
    
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 3959;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance);
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

export function sortResourcesByDistance(resources, userCoords) {
  if (!userCoords) {
    return resources;
  }

  const resourcesWithDistance = resources.map((resource) => {
    if (resource.latitude && resource.longitude) {
      const distance = calculateDistance(
        userCoords.latitude,
        userCoords.longitude,
        resource.latitude,
        resource.longitude
      );
      return { ...resource, distance };
    }
    return { ...resource, distance: 999999 };
  });

  return resourcesWithDistance.sort((a, b) => {
    if (a.distance === 999999 && b.distance === 999999) return 0;
    if (a.distance === 999999) return 1;
    if (b.distance === 999999) return -1;
    return a.distance - b.distance;
  });
}

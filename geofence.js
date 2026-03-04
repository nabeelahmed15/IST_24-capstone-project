/**
 * RakshaSetu - Geo-Fencing Module
 * Ray Casting Point-in-Polygon Algorithm
 */

// Point-in-Polygon using Ray Casting
function isPointInPolygon(lat, lng, polygon) {
    if (!polygon || polygon.length < 3) return false;
    
    let isInside = false;
    const n = polygon.length;
    
    for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];
        
        const intersect = ((yi > lng) !== (yj > lng)) && 
                        (lng < (xj - xi) * (lng - yi) / (yj - yi) + xi);
        if (intersect) isInside = !isInside;
    }
    
    return isInside;
}

function checkSafeZone(lat, lng, safeZones) {
    for (let i = 0; i < safeZones.length; i++) {
        if (isPointInPolygon(lat, lng, safeZones[i])) {
            return { isInside: true, zoneIndex: i };
        }
    }
    return { isInside: false, zoneIndex: null };
}

function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    
    return R * c;
}

function detectAnomaly(currentLocation, previousLocation) {
    if (!previousLocation) return { isAnomaly: false, reason: null };
    
    const distance = calculateDistance(
        previousLocation.lat, previousLocation.lng,
        currentLocation.lat, currentLocation.lng
    );
    
    const timeElapsed = (currentLocation.timestamp - previousLocation.timestamp) / 1000;
    
    if (timeElapsed > 30 && distance < 5) {
        return { isAnomaly: true, reason: 'SUDDEN_STOP', message: 'No movement detected for 30+ seconds' };
    }
    
    if (Math.abs(currentLocation.speed - previousLocation.speed) > 15) {
        return { isAnomaly: true, reason: 'ABNORMAL_SPEED', message: 'Sudden speed change detected' };
    }
    
    if (currentLocation.speed > 10) {
        return { isAnomaly: true, reason: 'HIGH_SPEED', message: 'Abnormally high speed detected' };
    }
    
    return { isAnomaly: false, reason: null };
}

module.exports = { isPointInPolygon, checkSafeZone, calculateDistance, detectAnomaly };

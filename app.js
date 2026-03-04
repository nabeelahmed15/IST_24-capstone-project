/**
 * RakshaSetu - Client Application JavaScript
 * Smart Tourist Safety Monitoring System
 * 
 * This handles both Tourist App and Admin Dashboard functionality
 */

// ============================================
// CONFIGURATION
// ============================================
const SERVER_URL = window.location.hostname;
const WS_URL = `ws://${SERVER_URL}:3000`;
const API_URL = `http://${SERVER_URL}:3000/api`;

// ============================================
// GLOBAL STATE
// ============================================
let socket = null;
let isTracking = false;
let locationWatchId = null;
let map = null;
let miniMap = null;
let touristMarker = null;
let touristMarkers = {};
let safeZonePolygon = null;
let currentUserId = null;

// ============================================
// DETECT PAGE TYPE
// ============================================
const isTouristPage = document.getElementById('trackingBtn') !== null;
const isAdminPage = document.getElementById('tab-map') !== null;

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    if (isTouristPage) {
        initTouristApp();
    } else if (isAdminPage) {
        initAdminDashboard();
    }
});

// ============================================
// TOURIST APP FUNCTIONS
// ============================================

function initTouristApp() {
    console.log('Initializing Tourist App...');
    
    // Generate a unique user ID
    currentUserId = 'TOURIST-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    // Initialize mini map
    initMiniMap();
    
    // Connect to WebSocket server
    connectWebSocket();
}

function initMiniMap() {
    // Default center (India)
    const defaultCenter = [20.5937, 78.9629];
    
    miniMap = L.map('miniMap').setView(defaultCenter, 5);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(miniMap);
}

function connectWebSocket() {
    socket = new WebSocket(WS_URL);

    socket.onopen = () => {
        console.log('WebSocket connected');
        updateConnectionStatus(true);
        
        // Register as tourist
        socket.send(JSON.stringify({
            type: 'register',
            userId: currentUserId,
            name: 'Demo Tourist'
        }));
    };

    socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleSocketMessage(data);
    };

    socket.onclose = () => {
        console.log('WebSocket disconnected');
        updateConnectionStatus(false);
        
        // Try to reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
    };

    socket.onerror = (error) => {
        console.error('WebSocket error:', error);
    };
}

function handleSocketMessage(data) {
    console.log('Received:', data.type);
    
    switch (data.type) {
        case 'registered':
            console.log('Registered successfully:', data.tourist);
            break;
            
        case 'locationUpdate':
            updateTouristLocation(data);
            break;
            
        case 'alert':
            showAlertNotification(data);
            break;
    }
}

function updateConnectionStatus(connected) {
    const dot = document.getElementById('connectionDot');
    const text = document.getElementById('connectionText');
    
    if (connected) {
        dot.className = 'status-dot online';
        text.textContent = 'Connected - Tracking Active';
    } else {
        dot.className = 'status-dot offline';
        text.textContent = 'Disconnected - Reconnecting...';
    }
}

function toggleTracking() {
    const btn = document.getElementById('trackingBtn');
    const btnText = document.getElementById('trackingBtnText');
    
    if (!isTracking) {
        // Start tracking
        startTracking();
        btn.classList.add('active');
        btnText.textContent = 'Stop Tracking';
        isTracking = true;
    } else {
        // Stop tracking
        stopTracking();
        btn.classList.remove('active');
        btnText.textContent = 'Start Tracking';
        isTracking = false;
    }
}

function startTracking() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }

    // Request location updates
    locationWatchId = navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude, speed } = position.coords;
            const speedMps = speed || 0;
            
            // Update display
            document.getElementById('latDisplay').textContent = latitude.toFixed(6);
            document.getElementById('lngDisplay').textContent = longitude.toFixed(6);
            document.getElementById('speedDisplay').textContent = speedMps.toFixed(2) + ' m/s';
            
            // Update mini map
            if (miniMap) {
                if (touristMarker) {
                    touristMarker.setLatLng([latitude, longitude]);
                } else {
                    touristMarker = L.marker([latitude, longitude]).addTo(miniMap);
                    touristMarker.bindPopup('You are here').openPopup();
                }
                miniMap.setView([latitude, longitude], 15);
            }
            
            // Send location to server
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({
                    type: 'locationUpdate',
                    lat: latitude,
                    lng: longitude,
                    speed: speedMps
                }));
            }
        },
        (error) => {
            console.error('Geolocation error:', error);
            alert('Error getting location: ' + error.message);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

function stopTracking() {
    if (locationWatchId !== null) {
        navigator.geolocation.clearWatch(locationWatchId);
        locationWatchId = null;
    }
    
    // Notify server
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
            type: 'stopTracking'
        }));
    }
}

function triggerSOS() {
    const btn = document.getElementById('sosBtn');
    
    if (btn.classList.contains('active')) {
        return; // Already sent
    }
    
    // Check if socket is connected
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        alert('Not connected to server. Please wait for connection and try again.');
        return;
    }
    
    // Get current location
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            
            // Update display with current location
            document.getElementById('latDisplay').textContent = latitude.toFixed(6);
            document.getElementById('lngDisplay').textContent = longitude.toFixed(6);
            
            // Send SOS alert with location
            socket.send(JSON.stringify({
                type: 'sosAlert',
                lat: latitude,
                lng: longitude
            }));
            
            console.log('SOS sent with location:', latitude, longitude);
            
            // Visual feedback
            btn.classList.add('active');
            btn.textContent = '✅ SOS SENT!';
            
            // Update safety status
            updateSafetyStatus('sos');
            
            alert('SOS Alert sent! Help is on the way.');
            
            // Reset after 10 seconds
            setTimeout(() => {
                btn.classList.remove('active');
                btn.textContent = '🆘 EMERGENCY SOS';
            }, 10000);
        },
        (error) => {
            console.error('Geolocation error:', error);
            
            // Get last known location or use default
            const lastLat = document.getElementById('latDisplay').textContent;
            const lastLng = document.getElementById('lngDisplay').textContent;
            
            const lat = parseFloat(lastLat) || 20.5937;
            const lng = parseFloat(lastLng) || 78.9629;
            
            // Send SOS anyway with last known or default location
            socket.send(JSON.stringify({
                type: 'sosAlert',
                lat: lat,
                lng: lng
            }));
            
            console.log('SOS sent with fallback location:', lat, lng);
            
            // Update safety status
            updateSafetyStatus('sos');
            
            alert('SOS Alert sent with last known location!');
            btn.classList.add('active');
            btn.textContent = '✅ SOS SENT!';
            
            setTimeout(() => {
                btn.classList.remove('active');
                btn.textContent = '🆘 EMERGENCY SOS';
            }, 10000);
        }
    );
}

function updateSafetyStatus(status) {
    const statusDiv = document.getElementById('safetyStatus');
    const statusTitle = document.getElementById('statusTitle');
    const statusMessage = document.getElementById('statusMessage');
    const warningMessage = document.getElementById('warningMessage');
    
    if (status === 'sos') {
        statusDiv.className = 'safety-status sos';
        statusDiv.querySelector('.safety-icon').textContent = '🚨';
        statusTitle.textContent = 'SOS ALERT ACTIVE';
        statusMessage.textContent = 'Emergency services have been notified!';
        warningMessage.style.display = 'none';
    } else if (status === 'warning') {
        statusDiv.className = 'safety-status warning';
        statusDiv.querySelector('.safety-icon').textContent = '⚠️';
        statusTitle.textContent = 'Warning';
        statusMessage.textContent = 'You have left the safe zone!';
        warningMessage.style.display = 'block';
    } else if (status === 'safe') {
        statusDiv.className = 'safety-status safe';
        statusDiv.querySelector('.safety-icon').textContent = '✅';
        statusTitle.textContent = 'Safe Zone';
        statusMessage.textContent = 'You are within the designated safe area';
        warningMessage.style.display = 'none';
    }
}

function updateTouristLocation(data) {
    const { status, inSafeZone } = data;
    
    // Update safety status display
    const statusDiv = document.getElementById('safetyStatus');
    const statusTitle = document.getElementById('statusTitle');
    const statusMessage = document.getElementById('statusMessage');
    const warningMessage = document.getElementById('warningMessage');
    
    if (status === 'sos') {
        statusDiv.className = 'safety-status sos';
        statusDiv.querySelector('.safety-icon').textContent = '🚨';
        statusTitle.textContent = 'SOS ALERT ACTIVE';
        statusMessage.textContent = 'Emergency services have been notified!';
        warningMessage.style.display = 'none';
    } else if (!inSafeZone) {
        statusDiv.className = 'safety-status warning';
        statusDiv.querySelector('.safety-icon').textContent = '⚠️';
        statusTitle.textContent = 'Warning';
        statusMessage.textContent = 'You have left the safe zone!';
        warningMessage.style.display = 'block';
    } else {
        statusDiv.className = 'safety-status safe';
        statusDiv.querySelector('.safety-icon').textContent = '✅';
        statusTitle.textContent = 'Safe Zone';
        statusMessage.textContent = 'You are within the designated safe area';
        warningMessage.style.display = 'none';
    }
}

function showAlertNotification(data) {
    // Show browser notification if permitted
    if (Notification.permission === 'granted') {
        new Notification('RakshaSetu Alert', {
            body: `${data.type}: ${data.message}`,
            icon: '🛡️'
        });
    }
}

// Request notification permission
if (isTouristPage && 'Notification' in window) {
    Notification.requestPermission();
}


// ============================================
// ADMIN DASHBOARD FUNCTIONS
// ============================================

function initAdminDashboard() {
    console.log('Initializing Admin Dashboard...');
    
    // Initialize map
    initMap();
    
    // Setup navigation
    setupNavigation();
    
    // Connect to WebSocket
    connectAdminWebSocket();
    
    // Load initial data
    loadInitialData();
}

function initMap() {
    // Default center (India)
    const defaultCenter = [20.5937, 78.9629];
    
    map = L.map('map').setView(defaultCenter, 6);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Draw safe zone polygon
    drawSafeZone();
}

function drawSafeZone() {
    // Safe zone coordinates from server
    const safeZoneCoords = [
        [20.55, 78.95],
        [20.55, 79.15],
        [20.70, 79.15],
        [20.70, 78.95]
    ];
    
    // Draw polygon
    safeZonePolygon = L.polygon(safeZoneCoords, {
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.15,
        weight: 2
    }).addTo(map);
    
    safeZonePolygon.bindPopup('<b>Safe Zone</b><br>Tourists should remain within this area');
    
    // Fit map to safe zone
    map.fitBounds(safeZonePolygon.getBounds());
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Show corresponding tab content
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.getElementById(`tab-${tabId}`).classList.add('active');
        });
    });
}

function connectAdminWebSocket() {
    socket = new WebSocket(WS_URL);

    socket.onopen = () => {
        console.log('Admin WebSocket connected');
        updateAdminConnectionStatus(true);
    };

    socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleAdminMessage(data);
    };

    socket.onclose = () => {
        console.log('Admin WebSocket disconnected');
        updateAdminConnectionStatus(false);
        
        // Try to reconnect
        setTimeout(connectAdminWebSocket, 3000);
    };

    socket.onerror = (error) => {
        console.error('WebSocket error:', error);
    };
}

function updateAdminConnectionStatus(connected) {
    const serverStatus = document.getElementById('serverStatus');
    const wsStatus = document.getElementById('wsStatus');
    
    if (connected) {
        serverStatus.className = 'status-indicator online';
        serverStatus.innerHTML = '<span class="status-dot online"></span> Online';
        
        wsStatus.className = 'status-indicator online';
        wsStatus.innerHTML = '<span class="status-dot online"></span> Connected';
    } else {
        serverStatus.className = 'status-indicator offline';
        serverStatus.innerHTML = '<span class="status-dot offline"></span> Offline';
        
        wsStatus.className = 'status-indicator offline';
        wsStatus.innerHTML = '<span class="status-dot offline"></span> Disconnected';
    }
}

function handleAdminMessage(data) {
    console.log('Admin received:', data.type, data);
    
    switch (data.type) {
        case 'locationUpdate':
            updateTouristOnMap(data);
            updateTouristsList(data);
            updateStats();
            break;
            
        case 'alert':
        case 'sosAlert':
            addAlertToList(data);
            updateStats();
            
            // If it's an SOS alert, show prominent notification
            if (data.type === 'SOS') {
                showSOSNotification(data);
            }
            break;
            
        case 'touristJoined':
            console.log('New tourist joined:', data);
            break;
            
        case 'touristLeft':
            removeTouristFromMap(data.id);
            updateStats();
            break;
    }
}

// Show prominent SOS notification on admin dashboard
function showSOSNotification(alert) {
    // Create a modal-like notification
    const notification = document.createElement('div');
    notification.id = 'sos-notification';
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(239, 68, 68, 0.95);
        color: white;
        padding: 2rem 3rem;
        border-radius: 20px;
        text-align: center;
        z-index: 10000;
        box-shadow: 0 0 50px rgba(239, 68, 68, 0.8);
        animation: sosPulse 1s infinite;
    `;
    
    notification.innerHTML = `
        <div style="font-size: 4rem; margin-bottom: 1rem;">🚨</div>
        <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">SOS EMERGENCY!</h2>
        <p style="font-size: 1.2rem;">${alert.userId}</p>
        <p style="font-size: 1rem; margin-top: 1rem;">
            📍 Location: ${alert.location.lat.toFixed(4)}, ${alert.location.lng.toFixed(4)}
        </p>
        <button onclick="this.parentElement.remove()" 
                style="margin-top: 1.5rem; padding: 10px 30px; 
                       background: white; color: #ef4444; 
                       border: none; border-radius: 10px; 
                       font-size: 1rem; font-weight: bold; cursor: pointer;">
            ACKNOWLEDGE
        </button>
    `;
    
    document.body.appendChild(notification);
    
    // Add animation style if not exists
    if (!document.getElementById('sos-anim-style')) {
        const style = document.createElement('style');
        style.id = 'sos-anim-style';
        style.textContent = `
            @keyframes sosPulse {
                0% { transform: translate(-50%, -50%) scale(1); }
                50% { transform: translate(-50%, -50%) scale(1.05); }
                100% { transform: translate(-50%, -50%) scale(1); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Play alert sound (optional - browser may block)
    try {
        const audio = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 'A'.repeat(100));
        audio.volume = 0.3;
        audio.play().catch(() => {});
    } catch(e) {}
    
    // Switch to alerts tab
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelector('[data-tab="alerts"]').classList.add('active');
    document.getElementById('tab-alerts').classList.add('active');
}

function loadInitialData() {
    // Load tourists
    fetch(`${API_URL}/tourists`)
        .then(res => res.json())
        .then(data => {
            if (data.tourists) {
                data.tourists.forEach(tourist => {
                    updateTouristOnMap(tourist);
                    updateTouristsList(tourist);
                });
                updateStats();
            }
        })
        .catch(err => console.error('Error loading tourists:', err));
    
    // Load alerts
    fetch(`${API_URL}/alerts`)
        .then(res => res.json())
        .then(data => {
            if (data.alerts) {
                data.alerts.forEach(alert => {
                    addAlertToList(alert);
                });
            }
        })
        .catch(err => console.error('Error loading alerts:', err));
}

function updateTouristOnMap(tourist) {
    const { id, lat, lng, status, userId } = tourist;
    
    // Remove existing marker if any
    if (touristMarkers[id]) {
        map.removeLayer(touristMarkers[id]);
    }
    
    // Determine marker color based on status
    let color = '#10b981'; // green - safe
    let iconEmoji = '🟢';
    
    if (status === 'warning') {
        color = '#f59e0b'; // yellow
        iconEmoji = '🟡';
    } else if (status === 'sos') {
        color = '#ef4444'; // red
        iconEmoji = '🚨';
    }
    
    // Create custom marker
    const marker = L.circleMarker([lat, lng], {
        radius: 12,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    }).addTo(map);
    
    // Add popup
    marker.bindPopup(`
        <b>${userId}</b><br>
        Status: ${status.toUpperCase()}<br>
        Lat: ${lat.toFixed(4)}<br>
        Lng: ${lng.toFixed(4)}
    `);
    
    // Store marker reference
    touristMarkers[id] = marker;
}

function removeTouristFromMap(touristId) {
    if (touristMarkers[touristId]) {
        map.removeLayer(touristMarkers[touristId]);
        delete touristMarkers[touristId];
    }
    
    // Also remove from table
    const row = document.querySelector(`tr[data-id="${touristId}"]`);
    if (row) {
        row.remove();
    }
    
    // Update count
    const count = document.getElementById('touristCount');
    const rows = document.querySelectorAll('#touristsTableBody tr');
    count.textContent = `${rows.length} tourists`;
}

function updateTouristsList(tourist) {
    const tbody = document.getElementById('touristsTableBody');
    
    // Check if tourist already exists in table
    let row = document.querySelector(`tr[data-id="${tourist.id}"]`);
    
    if (!row) {
        // Create new row
        row = document.createElement('tr');
        row.setAttribute('data-id', tourist.id);
        tbody.appendChild(row);
    }
    
    // Update row content
    const statusClass = tourist.status;
    const lastUpdate = new Date(tourist.lastUpdate).toLocaleTimeString();
    
    row.innerHTML = `
        <td><strong>${tourist.userId}</strong></td>
        <td><span class="status-badge ${statusClass}">${tourist.status.toUpperCase()}</span></td>
        <td>${tourist.lat.toFixed(4)}</td>
        <td>${tourist.lng.toFixed(4)}</td>
        <td>${tourist.speed.toFixed(2)} m/s</td>
        <td>${lastUpdate}</td>
    `;
    
    // Update count
    const count = document.getElementById('touristCount');
    const rows = document.querySelectorAll('#touristsTableBody tr');
    count.textContent = `${rows.length} tourist${rows.length !== 1 ? 's' : ''}`;
}

function addAlertToList(alert) {
    const list = document.getElementById('alertsList');
    
    // Remove empty state if present
    const emptyState = list.querySelector('.text-center');
    if (emptyState) {
        emptyState.remove();
    }
    
    // Determine alert type styling
    let iconClass = 'anomaly';
    let icon = '⚠️';
    
    if (alert.type === 'SOS') {
        iconClass = 'sos';
        icon = '🚨';
    } else if (alert.type === 'GEO_FENCE_BREACH') {
        iconClass = 'geo-fence';
        icon = '🔴';
    }
    
    // Create alert item
    const alertItem = document.createElement('div');
    alertItem.className = 'alert-item';
    alertItem.innerHTML = `
        <div class="alert-icon ${iconClass}">${icon}</div>
        <div class="alert-content">
            <div class="alert-title">${alert.userId} - ${alert.type}</div>
            <div class="alert-message">${alert.message}</div>
            <div class="alert-time">${new Date(alert.timestamp).toLocaleString()}</div>
        </div>
    `;
    
    // Add to beginning of list
    list.insertBefore(alertItem, list.firstChild);
    
    // Update badge
    const badge = document.getElementById('alertBadge');
    const alertCount = list.querySelectorAll('.alert-item').length;
    badge.textContent = alertCount;
    badge.style.display = alertCount > 0 ? 'inline' : 'none';
}

function updateStats() {
    // Get all tourists from markers
    const tourists = Object.values(touristMarkers).map(marker => {
        return marker; // We need to track status separately
    });
    
    // For simplicity, we'll recalculate from the table
    const rows = document.querySelectorAll('#touristsTableBody tr');
    let safe = 0;
    let warning = 0;
    let sos = 0;
    
    rows.forEach(row => {
        const badge = row.querySelector('.status-badge');
        if (badge) {
            const status = badge.className.replace('status-badge ', '').trim();
            if (status === 'safe') safe++;
            else if (status === 'warning') warning++;
            else if (status === 'sos') sos++;
        }
    });
    
    document.getElementById('statTourists').textContent = rows.length;
    document.getElementById('statSafe').textContent = safe;
    document.getElementById('statWarnings').textContent = warning;
    document.getElementById('statSOS').textContent = sos;
}

function clearAlerts() {
    const list = document.getElementById('alertsList');
    list.innerHTML = `
        <div class="text-center text-muted" style="padding: 2rem;">
            <p>No alerts yet. System is stable.</p>
        </div>
    `;
    
    const badge = document.getElementById('alertBadge');
    badge.textContent = '0';
    badge.style.display = 'none';
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format timestamp to readable time
 */
function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
}

/**
 * Calculate color based on status
 */
function getStatusColor(status) {
    switch (status) {
        case 'safe':
            return '#10b981';
        case 'warning':
            return '#f59e0b';
        case 'sos':
            return '#ef4444';
        default:
            return '#6b7280';
    }
}


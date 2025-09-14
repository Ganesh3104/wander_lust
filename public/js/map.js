// Check if listingData exists and has coordinates
if (window.listingData && window.listingData.geometry && window.listingData.geometry.coordinates) {
  const coords = window.listingData.geometry.coordinates;
  const lat = coords[1]; // GeoJSON format = [lng, lat]
  const lon = coords[0];

  // Initialize the map at the listing location
  var map = L.map('map').setView([lat, lon], 10);

  // Load and display OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // Add a marker at listing location
  var marker = L.marker([lat, lon]).addTo(map);
  marker.bindPopup(`<b>${window.listingData.title}</b><br>${window.listingData.location}`).openPopup();
} else {
  // Fallback if no coordinates are available
  var map = L.map('map').setView([20.5937, 78.9629], 5); // India center

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  console.warn("No geometry found for this listing, showing default India map.");
}

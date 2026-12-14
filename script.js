
console.log("Mangaluru Transit Finder loaded successfully!");

// ======================================
// 1. SAMPLE BUS ROUTES
// ======================================

const busRoutes = [
  {
    name: "Sample Route 1",
    stops: [
      { name: "Statebank", lat: 12.8642, lng: 74.8430 },
      { name: "Hampankatta", lat: 12.8670, lng: 74.8420 },
      { name: "Kankanady", lat: 12.8760, lng: 74.8570 },
      { name: "Pumpwell", lat: 12.8830, lng: 74.8600 }
    ]
  },
  {
    name: "Sample Route 2",
    stops: [
      { name: "Statebank", lat: 12.8642, lng: 74.8430 },
      { name: "Hampankatta", lat: 12.8670, lng: 74.8420 },
      { name: "Lalbagh", lat: 12.8790, lng: 74.8440 },
      { name: "Surathkal", lat: 13.0067, lng: 74.7940 }
    ]
  },
  {
    name: "Sample Route 3",
    stops: [
      { name: "Pumpwell", lat: 12.8830, lng: 74.8600 },
      { name: "Kankanady", lat: 12.8760, lng: 74.8570 },
      { name: "Hampankatta", lat: 12.8670, lng: 74.8420 },
      { name: "Statebank", lat: 12.8642, lng: 74.8430 }
    ]
  }
];

// ======================================
// 2. NORMALIZE LOCATION NAMES
// ======================================

function normalizeLocation(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// ======================================
// 3. INITIALIZE MAP
// ======================================

const map = L.map("map").setView([12.9141, 74.8560], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const routeLayer = L.layerGroup().addTo(map);

// ======================================
// 4. DISTANCE CALCULATION
// ======================================

function calculateDistance(point1, point2) {
  const R = 6371;

  const lat1 = point1.lat * Math.PI / 180;
  const lat2 = point2.lat * Math.PI / 180;

  const deltaLat = (point2.lat - point1.lat) * Math.PI / 180;
  const deltaLng = (point2.lng - point1.lng) * Math.PI / 180;

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(deltaLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function getTotalDistance(stops) {
  let total = 0;

  for (let i = 0; i < stops.length - 1; i++) {
    total += calculateDistance(stops[i], stops[i + 1]);
  }

  return total;
}

// ======================================
// 5. ESTIMATED TRAVEL TIME
// ======================================

function getTravelTime(distance) {
  const averageSpeed = 20;
  return Math.ceil((distance / averageSpeed) * 60);
}

// ======================================
// 6. LOCATION SUGGESTIONS
// ======================================

const locations = new Set();

busRoutes.forEach(route => {
  route.stops.forEach(stop => locations.add(stop.name));
});

if (typeof transportRoutes !== "undefined") {
  transportRoutes.forEach(route => {
    route.stops.forEach(stop => locations.add(stop));
  });
}

const locationList = document.getElementById("locations");

locations.forEach(location => {
  const option = document.createElement("option");
  option.value = location;
  locationList.appendChild(option);
});

// ======================================
// 7. SEARCH ROUTES
// ======================================

document.getElementById("routeForm").addEventListener("submit", function(event) {

  event.preventDefault();

  const source = normalizeLocation(
    document.getElementById("source").value.trim()
  );

  const destination = normalizeLocation(
    document.getElementById("destination").value.trim()
  );

  const message = document.getElementById("message");
  const routeList = document.getElementById("routeList");

  routeList.innerHTML = "";
  routeLayer.clearLayers();

  if (!source || !destination) {
    message.textContent = "Please enter both locations.";
    return;
  }

  if (source === destination) {
    message.textContent = "Starting point and destination cannot be the same.";
    return;
  }

  // ======================================
  // 8. SEARCH SAMPLE ROUTES
  // ======================================

  const foundRoutes = [];

  busRoutes.forEach(route => {

    const stops = route.stops;

    const startIndex = stops.findIndex(
      stop => normalizeLocation(stop.name) === source
    );

    const endIndex = stops.findIndex(
      stop => normalizeLocation(stop.name) === destination
    );

    if (startIndex !== -1 && endIndex !== -1) {

      let selectedStops;

      if (startIndex < endIndex) {
        selectedStops = stops.slice(startIndex, endIndex + 1);
      } else {
        selectedStops = stops.slice(endIndex, startIndex + 1).reverse();
      }

      const distance = getTotalDistance(selectedStops);
      const duration = getTravelTime(distance);

      foundRoutes.push({
        name: route.name,
        stops: selectedStops,
        distance: distance,
        duration: duration
      });
    }
  });

  // ======================================
  // 9. SEARCH RESEARCHED BUS ROUTES
  // ======================================

  let foundTransportRoutes = [];

  if (typeof transportRoutes !== "undefined") {

    foundTransportRoutes = transportRoutes.filter(route => {
      const stopNames = route.stops.map(normalizeLocation);

      return stopNames.includes(source) &&
             stopNames.includes(destination);
    });
  }

  // ======================================
  // 10. DISPLAY RESEARCHED BUS ROUTES
  // ======================================

  foundTransportRoutes.forEach(route => {

    const stopNames = route.stops.map(normalizeLocation);

    const startIndex = stopNames.indexOf(source);
    const endIndex = stopNames.indexOf(destination);

    if (startIndex === -1 || endIndex === -1) return;

    let selectedStops;

    if (startIndex < endIndex) {
      selectedStops = route.stops.slice(startIndex, endIndex + 1);
    } else {
      selectedStops = route.stops.slice(endIndex, startIndex + 1).reverse();
    }

    const card = document.createElement("div");
    card.className = "route-card";

    const heading = document.createElement("h3");
    heading.textContent = "🚌 Bus " + route.routeNumber + " - " + route.routeName;

    const stopsText = document.createElement("p");
    stopsText.textContent = "Stops: " + selectedStops.join(" → ");

    const typeText = document.createElement("p");
    typeText.textContent = "Transport: " + route.transportType;

    const note = document.createElement("p");
    note.textContent = "Distance and travel time are not yet verified for this route.";

    card.appendChild(heading);
    card.appendChild(stopsText);
    card.appendChild(typeText);
    card.appendChild(note);

    routeList.appendChild(card);
  });

  // ======================================
  // 11. DISPLAY SAMPLE ROUTES
  // ======================================

  foundRoutes.forEach(route => {

    const card = document.createElement("div");
    card.className = "route-card";

    const heading = document.createElement("h3");
    heading.textContent = "🚌 " + route.name;

    const stopsText = document.createElement("p");
    stopsText.textContent =
      "Stops: " + route.stops.map(stop => stop.name).join(" → ");

    const distanceText = document.createElement("p");
    distanceText.textContent =
      "📍 Distance: " + route.distance.toFixed(2) + " km";

    const timeText = document.createElement("p");
    timeText.textContent =
      "⏱ Estimated Time: " + route.duration + " minutes";

    card.appendChild(heading);
    card.appendChild(stopsText);
    card.appendChild(distanceText);
    card.appendChild(timeText);

    routeList.appendChild(card);
  });

  // ======================================
  // 12. SHOW SEARCH RESULT MESSAGE
  // ======================================

  const totalRoutes = foundRoutes.length + foundTransportRoutes.length;

  if (totalRoutes === 0) {
    message.textContent = "No matching routes found.";
  } else {
    message.textContent = totalRoutes + " matching route(s) found.";
  }

  // ======================================
  // 13. DRAW ROUTES ON THE MAP
  // ======================================

  
    // Draw route line
  
  // ======================================
  // 13. DRAW ROUTES ON THE MAP
  // ======================================

  const allCoordinates = [];

  const routeColors = {
    "Sample Route 1": "#e53935",
    "Sample Route 2": "#2e7d32",
    "Sample Route 3": "#ef6c00"
  };

  foundRoutes.forEach(route => {

    const coordinates = route.stops.map(stop => [
      stop.lat,
      stop.lng
    ]);

    if (coordinates.length < 2) return;

    const line = L.polyline(coordinates, {
      color: routeColors[route.name] || "#2563eb",
      weight: 7,
      opacity: 1
    });

    line.addTo(routeLayer);

    L.marker(coordinates[0])
      .bindPopup("Starting Point: " + route.stops[0].name)
      .addTo(routeLayer);

    const lastIndex = route.stops.length - 1;

    L.marker(coordinates[lastIndex])
      .bindPopup("Destination: " + route.stops[lastIndex].name)
      .addTo(routeLayer);

    allCoordinates.push(...coordinates);
  });

  if (allCoordinates.length > 0) {
    map.fitBounds(L.latLngBounds(allCoordinates), {
      padding: [40, 40]
    });
  }

    });
  


/**
 * Ivatan Stay - Hotel Booking Prototype
 * A Vanilla JavaScript implementation demonstrating DOM manipulation,
 * state management, and event handling designed as a learning resource.
 */

// --- 1. State Management & Mock Data ---

// Array of hotel objects representing real-world Batanes examples
const hotelsData = [
  {
    id: 1,
    name: "Amboy Hometel",
    location: "Basco",
    pricePerNight: 2800,
    image: "Amboy Hometel.png", // Image file path
  },
  {
    id: 2,
    name: "Hillside Lodging",
    location: "Mahatao",
    pricePerNight: 1500,
    image: "Hillside Lodging.png",
  },
  {
    id: 3,
    name: "Fundacion Pacita",
    location: "Basco",
    pricePerNight: 9500,
    image: "Fundacion Pacita.png",
  },
  {
    id: 4,
    name: "Batanes Resort",
    location: "Basco",
    pricePerNight: 3500,
    image: "Batanes Resort.png",
  },
  {
    id: 5,
    name: "Vatan Inn",
    location: "Mahatao",
    pricePerNight: 1800,
    image: "Vatan Inn.png",
  },
];

// Current application state (Centralized State Management)
const state = {
  selectedLocation: "All", // Values: 'All', 'Basco', or 'Mahatao'
  checkInDate: null,
  checkOutDate: null,
  totalNights: 0, // Stores calculated number of nights
};

// --- 2. DOM Elements Selection ---
// Caching the DOM elements so we don't query the DOM repeatedly
const hotelGrid = document.getElementById("hotel-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const checkinInput = document.getElementById("checkin");
const checkoutInput = document.getElementById("checkout");
const summaryText = document.getElementById("total-nights-summary");
const errorText = document.getElementById("date-error");

// --- 3. Core Application Logic ---

/**
 * Initializes the application on start up.
 */
function init() {
  // 1. Setup Data Minimums (Restrict past dates)
  const today = new Date().toISOString().split("T")[0];
  checkinInput.min = today;
  checkoutInput.min = today;

  // 2. Initial Render of all hotels
  renderHotels(hotelsData);

  // 3. Bind all user events
  setupEventListeners();
}

/**
 * Sets up all necessary event listeners for the application
 */
function setupEventListeners() {
  // Location Filter Buttons Logic
  filterButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      // A. Update UI styling for active button
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      event.target.classList.add("active");

      // B. Update application state with new location
      state.selectedLocation = event.target.dataset.location;

      // C. Trigger a filter evaluation and UI re-render
      filterAndRenderHotels();
    });
  });

  // Date Picker Logic - Listen for changes in inputs
  checkinInput.addEventListener("change", (event) => {
    state.checkInDate = event.target.value;
    // Optionally update the min checkout date to be checkin date
    checkoutInput.min = event.target.value;
    calculateStayDuration();
  });

  checkoutInput.addEventListener("change", (event) => {
    state.checkOutDate = event.target.value;
    calculateStayDuration();
  });
}

/**
 * Filters the hotels data array based on the current state.selectedLocation
 * and triggers a re-render of the DOM grid.
 */
function filterAndRenderHotels() {
  let filteredHotels;

  // Evaluate the filter condition
  if (state.selectedLocation === "All") {
    filteredHotels = hotelsData; // Show everything
  } else {
    // Filter by location matching the state
    filteredHotels = hotelsData.filter((hotel) => {
      return hotel.location === state.selectedLocation;
    });
  }

  // Pass the newly filtered array to the render function
  renderHotels(filteredHotels);
}

/**
 * Dynamically builds and renders HTML for hotel cards into the grid
 * @param {Array} hotels - Array of hotel objects to render
 */
function renderHotels(hotels) {
  // 1. Clear out whatever is currently inside the grid container
  hotelGrid.innerHTML = "";

  // 2. Handle Zero-State (If filter returns no results)
  if (hotels.length === 0) {
    hotelGrid.innerHTML = "<p>No hotels found for this location.</p>";
    return;
  }

  // 3. Iterate over the data array and build DOM elements
  hotels.forEach((hotel) => {
    // Create an <article> element for each hotel card
    const cardElem = document.createElement("article");
    cardElem.className = "hotel-card";

    // Calculate total cost if nights are selected
    const totalCost = state.totalNights > 0 ? hotel.pricePerNight * state.totalNights : 0;
    const totalCostHTML = state.totalNights > 0 
      ? `<div class="hotel-total-cost">Total: ₱${totalCost.toLocaleString()} for ${state.totalNights} night${state.totalNights > 1 ? 's' : ''}</div>`
      : '';

    // Construct the inner HTML with template literals (Dynamic Injection)
    cardElem.innerHTML = `
      <div class="hotel-image">
        <img src="${hotel.image}" alt="${hotel.name}" />
      </div>
      <div class="hotel-info">
        <h3 class="hotel-name">${hotel.name}</h3>
        <div class="hotel-location">
          <span>📍</span> ${hotel.location}, Batanes
        </div>
        <div class="hotel-price">
          ₱${hotel.pricePerNight.toLocaleString()} <span class="price-unit">/ night</span>
        </div>
        ${totalCostHTML}
      </div>
    `;

    // 4. Append the fully constructed card into the actual DOM grid
    hotelGrid.appendChild(cardElem);
  });
}

/**
 * Validates dates and calculates total stay duration,
 * then updates the Summary UI section.
 */
function calculateStayDuration() {
  // Only proceed if BOTH dates have been picked by the user
  if (!state.checkInDate || !state.checkOutDate) {
    return;
  }

  // Instantiate native Date objects from the string date values
  const checkIn = new Date(state.checkInDate);
  const checkOut = new Date(state.checkOutDate);

  // Reset visibility states
  errorText.classList.add("hidden");
  summaryText.classList.remove("hidden");

  // --- Validation Check ---
  // If Check-out date is earlier than or equal to Check-in date, it's invalid
  if (checkOut <= checkIn) {
    // Display validation error and hide summary
    errorText.classList.remove("hidden");
    summaryText.classList.add("hidden");
    return; // Stop function execution early
  }

  // --- Time Calculation ---
  // Get the difference in milliseconds
  const timeDifferenceMs = checkOut.getTime() - checkIn.getTime();

  // Formula to convert Milliseconds into Days:
  // Milliseconds -> Seconds (/1000) -> Minutes (/60) -> Hours (/60) -> Days (/24)
  const msInADay = 1000 * 60 * 60 * 24;
  const totalNights = Math.ceil(timeDifferenceMs / msInADay);

  // Store total nights in state for use in rendering
  state.totalNights = totalNights;

  // --- Update Dynamic Feedback UI ---
  let pluralS = totalNights > 1 ? "s" : "";
  summaryText.textContent = `Total Stay: ${totalNights} night${pluralS}`;

  // Re-render hotel cards to show total costs
  filterAndRenderHotels();
}

// --- 4. Bootstrapping ---
// Essential rule: Make sure DOM is fully loaded before JS tries to select elements
document.addEventListener("DOMContentLoaded", init);
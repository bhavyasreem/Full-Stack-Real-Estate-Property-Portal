// ==========================================================================
// CONFIGURATION & GLOBAL STATE
// ==========================================================================
const API_BASE_URL = 'http://127.0.0.1:8000';

// Global Session Helpers
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

function getUserRole() {
    return localStorage.getItem('userRole'); // 'customer', 'admin', or null
}

function setCurrentUser(user, role) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('userRole', role);
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
    window.location.href = 'index.html';
}

// Wishlist Helpers
function getWishlist() {
    const wishlist = localStorage.getItem('propertyWishlist');
    return wishlist ? JSON.parse(wishlist) : [];
}

function toggleWishlist(propertyId) {
    let wishlist = getWishlist();
    const index = wishlist.indexOf(propertyId);
    if (index === -1) {
        wishlist.push(propertyId);
    } else {
        wishlist.splice(index, 1);
    }
    localStorage.setItem('propertyWishlist', JSON.stringify(wishlist));
    return wishlist.includes(propertyId);
}

// Property Comparison Helpers
function getComparisonList() {
    const compare = localStorage.getItem('propertyCompare');
    return compare ? JSON.parse(compare) : [];
}

function toggleComparison(property) {
    let list = getComparisonList();
    const existingIndex = list.findIndex(p => p.property_id === property.property_id);
    
    if (existingIndex > -1) {
        list.splice(existingIndex, 1);
    } else {
        if (list.length >= 3) {
            alert("You can compare up to 3 properties at a time.");
            return false;
        }
        list.push(property);
    }
    localStorage.setItem('propertyCompare', JSON.stringify(list));
    updateCompareBar();
    return true;
}

// API Fetch Wrapper
async function apiFetch(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Set default headers
    options.headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    // Convert body to string if needed
    if (options.body && typeof options.body === 'object') {
        options.body = JSON.stringify(options.body);
    }
    
    try {
        const response = await fetch(url, options);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }
        return data;
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        throw error;
    }
}

// ==========================================================================
// DOM READY ROUTER
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    setupNavbar();
    updateCompareBar();
    
    // Determine active page
    const path = window.location.pathname;
    const pageName = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    
    if (pageName === 'index.html') {
        initHomePage();
    } else if (pageName === 'login.html') {
        initLoginPage();
    } else if (pageName === 'register.html') {
        initRegisterPage();
    } else if (pageName === 'properties.html') {
        initPropertiesPage();
    } else if (pageName === 'property_details.html') {
        initPropertyDetailsPage();
    } else if (pageName === 'bookings.html') {
        initBookingsPage();
    } else if (pageName === 'inquiries.html') {
        initInquiriesPage();
    } else if (pageName === 'customer_dashboard.html') {
        initCustomerDashboardPage();
    } else if (pageName === 'admin_dashboard.html') {
        initAdminDashboardPage();
    }
});

// ==========================================================================
// NAVBAR SETUP
// ==========================================================================
function setupNavbar() {
    const navLinksContainer = document.getElementById('nav-links');
    if (!navLinksContainer) return;
    
    const user = getCurrentUser();
    const role = getUserRole();
    
    let html = `
        <li><a href="index.html" class="nav-item" id="nav-home">Home</a></li>
        <li><a href="properties.html" class="nav-item" id="nav-properties">Properties</a></li>
    `;
    
    if (role === 'admin') {
        html += `
            <li><a href="admin_dashboard.html" class="nav-item" id="nav-admin">Admin Dashboard</a></li>
            <li><button onclick="logout()" class="btn btn-secondary btn-sm">Logout</button></li>
            <span style="font-size:0.85rem;color:var(--accent-color);font-weight:600;">(Admin)</span>
        `;
    } else if (role === 'customer') {
        html += `
            <li><a href="bookings.html" class="nav-item" id="nav-bookings">Schedule Visit</a></li>
            <li><a href="inquiries.html" class="nav-item" id="nav-inquiries">Inquiries</a></li>
            <li><a href="customer_dashboard.html" class="nav-item" id="nav-dashboard">Dashboard</a></li>
            <li><button onclick="logout()" class="btn btn-secondary btn-sm">Logout</button></li>
            <span style="font-size:0.85rem;color:var(--text-secondary);">Hi, ${user.full_name}</span>
        `;
    } else {
        html += `
            <li><a href="login.html" class="btn btn-secondary btn-sm">Login</a></li>
            <li><a href="register.html" class="btn btn-primary btn-sm">Register</a></li>
        `;
    }
    
    navLinksContainer.innerHTML = html;
    
    // Set Active State
    const path = window.location.pathname;
    const pageName = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    
    if (pageName === 'index.html') document.getElementById('nav-home')?.classList.add('active');
    if (pageName === 'properties.html') document.getElementById('nav-properties')?.classList.add('active');
    if (pageName === 'bookings.html') document.getElementById('nav-bookings')?.classList.add('active');
    if (pageName === 'inquiries.html') document.getElementById('nav-inquiries')?.classList.add('active');
    if (pageName === 'customer_dashboard.html') document.getElementById('nav-dashboard')?.classList.add('active');
    if (pageName === 'admin_dashboard.html') document.getElementById('nav-admin')?.classList.add('active');
}

// ==========================================================================
// HOME PAGE LOGIC
// ==========================================================================
async function initHomePage() {
    // Basic search functionality from Hero
    const searchForm = document.getElementById('hero-search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const location = document.getElementById('search-location').value;
            const type = document.getElementById('search-type').value;
            const price = document.getElementById('search-price').value;
            
            let query = `?location=${encodeURIComponent(location)}&type=${encodeURIComponent(type)}&price=${encodeURIComponent(price)}`;
            window.location.href = `properties.html${query}`;
        });
    }
    
    // Load Featured Properties (e.g. limit to 3 available properties)
    const container = document.getElementById('featured-properties-container');
    if (!container) return;
    
    try {
        container.innerHTML = `<div class="loading-spinner" style="grid-column:1/-1;text-align:center;padding:3rem;">Loading properties...</div>`;
        const properties = await apiFetch('/properties/');
        const featured = properties.filter(p => p.status === 'Available').slice(0, 3);
        
        if (featured.length === 0) {
            container.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);">No properties available.</div>`;
            return;
        }
        
        container.innerHTML = '';
        featured.forEach(prop => {
            container.appendChild(createPropertyCard(prop));
        });
    } catch (err) {
        container.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--danger);">Error loading properties: ${err.message}</div>`;
    }
}

// ==========================================================================
// LOGIN PAGE LOGIC
// ==========================================================================
function initLoginPage() {
    const loginForm = document.getElementById('login-form');
    const roleBtns = document.querySelectorAll('.role-btn');
    let selectedRole = 'customer'; // Default
    
    roleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            roleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedRole = btn.dataset.role;
            
            // Auto fill admin credentials for testing ease
            if (selectedRole === 'admin') {
                document.getElementById('login-email').value = 'admin@realestate.com';
                document.getElementById('login-password').value = 'admin123';
            } else {
                document.getElementById('login-email').value = '';
                document.getElementById('login-password').value = '';
            }
        });
    });
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            try {
                const response = await apiFetch('/customers/login/', {
                    method: 'POST',
                    body: { email, password }
                });
                
                // Login Success
                setCurrentUser(response.user, response.role);
                alert('Login Successful!');
                
                // Redirect
                if (response.role === 'admin') {
                    window.location.href = 'admin_dashboard.html';
                } else {
                    window.location.href = 'customer_dashboard.html';
                }
            } catch (err) {
                alert(`Login Failed: ${err.message}`);
            }
        });
    }
}

// ==========================================================================
// REGISTER PAGE LOGIC
// ==========================================================================
function initRegisterPage() {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const full_name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const phone = document.getElementById('reg-phone').value;
            const city = document.getElementById('reg-city').value;
            const password = document.getElementById('reg-password').value;
            const confirmPass = document.getElementById('reg-confirm-password').value;
            
            if (password !== confirmPass) {
                alert("Passwords do not match");
                return;
            }
            
            try {
                const payload = { full_name, email, phone, city, password };
                const response = await apiFetch('/customers/add/', {
                    method: 'POST',
                    body: payload
                });
                
                alert("Registration successful! Logging you in...");
                
                // Log in user
                setCurrentUser(response.customer, 'customer');
                window.location.href = 'customer_dashboard.html';
            } catch (err) {
                alert(`Registration failed: ${err.message}`);
            }
        });
    }
}

// ==========================================================================
// PROPERTIES LISTINGS PAGE LOGIC (ADVANCED FILTERS)
// ==========================================================================
let allPropertiesList = [];

async function initPropertiesPage() {
    const grid = document.getElementById('properties-page-grid');
    if (!grid) return;
    
    // Setup Filter Listeners
    const inputs = ['filter-search', 'filter-location', 'filter-type', 'filter-price-min', 'filter-price-max', 'filter-status'];
    inputs.forEach(id => {
        document.getElementById(id)?.addEventListener('input', applyFilters);
        document.getElementById(id)?.addEventListener('change', applyFilters);
    });
    
    try {
        grid.innerHTML = `<div class="loading-spinner" style="grid-column:1/-1;text-align:center;padding:3rem;">Loading properties...</div>`;
        
        // Fetch properties
        allPropertiesList = await apiFetch('/properties/');
        
        // Check query parameters for search from home screen
        const params = new URLSearchParams(window.location.search);
        const searchLoc = params.get('location');
        const searchType = params.get('type');
        const searchPrice = params.get('price');
        
        if (searchLoc) document.getElementById('filter-location').value = searchLoc;
        if (searchType) document.getElementById('filter-type').value = searchType;
        if (searchPrice) {
            // Price bracket mappings
            if (searchPrice === '1') { // < 50L
                document.getElementById('filter-price-max').value = 5000000;
            } else if (searchPrice === '2') { // 50L - 1Cr
                document.getElementById('filter-price-min').value = 5000000;
                document.getElementById('filter-price-max').value = 10000000;
            } else if (searchPrice === '3') { // > 1Cr
                document.getElementById('filter-price-min').value = 10000000;
            }
        }
        
        applyFilters();
    } catch (err) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--danger);">Error loading properties: ${err.message}</div>`;
    }
}

function applyFilters() {
    const grid = document.getElementById('properties-page-grid');
    if (!grid) return;
    
    const searchVal = document.getElementById('filter-search').value.toLowerCase();
    const locationVal = document.getElementById('filter-location').value.toLowerCase();
    const typeVal = document.getElementById('filter-type').value;
    const minPrice = parseFloat(document.getElementById('filter-price-min').value) || 0;
    const maxPrice = parseFloat(document.getElementById('filter-price-max').value) || Infinity;
    const statusVal = document.getElementById('filter-status').value;
    
    const filtered = allPropertiesList.filter(prop => {
        const matchesSearch = prop.property_title.toLowerCase().includes(searchVal) || prop.location.toLowerCase().includes(searchVal);
        const matchesLocation = locationVal === '' || prop.location.toLowerCase().includes(locationVal);
        const matchesType = typeVal === '' || prop.property_type === typeVal;
        const matchesStatus = statusVal === '' || prop.status === statusVal;
        const matchesPrice = prop.price >= minPrice && prop.price <= maxPrice;
        
        return matchesSearch && matchesLocation && matchesType && matchesStatus && matchesPrice;
    });
    
    grid.innerHTML = '';
    if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);padding:3rem;">No properties match the selected criteria.</div>`;
        return;
    }
    
    filtered.forEach(prop => {
        grid.appendChild(createPropertyCard(prop));
    });
}

// Helper to construct property HTML element card
function createPropertyCard(prop) {
    const card = document.createElement('div');
    card.className = 'property-card fade-in';
    
    const wishlist = getWishlist();
    const isWishlisted = wishlist.includes(prop.property_id);
    
    const compareList = getComparisonList();
    const isCompared = compareList.some(p => p.property_id === prop.property_id);
    
    card.innerHTML = `
        <div class="property-image-wrapper">
            <img src="${prop.image_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80'}" alt="${prop.property_title}" class="property-img" onerror="this.src='https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80'">
            <div class="property-badge-group">
                <span class="badge badge-${prop.status.toLowerCase()}">${prop.status}</span>
                <span class="badge badge-pending" style="background:rgba(255,255,255,0.1);color:#fff;">${prop.property_type}</span>
            </div>
            <button class="property-favorite-btn ${isWishlisted ? 'active' : ''}" onclick="event.preventDefault(); handleFavToggle(${prop.property_id}, this)">
                ♥
            </button>
        </div>
        <div class="property-content">
            <div class="property-price">₹${prop.price.toLocaleString('en-IN')}</div>
            <h3 class="property-title">${prop.property_title}</h3>
            <div class="property-location">📍 ${prop.location}</div>
            
            <div class="property-specs">
                <div class="spec-item">🛏️ ${prop.bedrooms} Bed</div>
                <div class="spec-item">🛁 ${prop.bathrooms} Bath</div>
                <div class="spec-item">📐 ${prop.area_sqft} sqft</div>
            </div>
            
            <div style="margin-bottom:1rem;font-size:0.8rem;display:flex;align-items:center;gap:0.5rem;">
                <input type="checkbox" id="comp-${prop.property_id}" ${isCompared ? 'checked' : ''} onchange="handleCompareToggle(${JSON.stringify(prop).replace(/"/g, '&quot;')}, this)">
                <label for="comp-${prop.property_id}" style="cursor:pointer;color:var(--text-secondary);">Compare Property</label>
            </div>
            
            <div class="property-footer">
                <a href="property_details.html?id=${prop.property_id}" class="btn btn-primary btn-sm">View Property</a>
            </div>
        </div>
    `;
    return card;
}

function handleFavToggle(id, btnElement) {
    const isFav = toggleWishlist(id);
    if (isFav) {
        btnElement.classList.add('active');
    } else {
        btnElement.classList.remove('active');
    }
}

function handleCompareToggle(prop, checkbox) {
    const success = toggleComparison(prop);
    if (!success) {
        checkbox.checked = !checkbox.checked;
    }
}

// ==========================================================================
// PROPERTY DETAILS PAGE (CAROUSEL & MAP INTEGRATION)
// ==========================================================================
let carouselIndex = 0;
let carouselSlides = [];

async function initPropertyDetailsPage() {
    const params = new URLSearchParams(window.location.search);
    const propId = parseInt(params.get('id'));
    
    if (!propId) {
        document.getElementById('details-page').innerHTML = '<div style="text-align:center;padding:5rem;">No Property Selected. <a href="properties.html" class="text-accent">Go back</a></div>';
        return;
    }
    
    try {
        // Fetch properties & agents
        const properties = await apiFetch('/properties/');
        const agents = await apiFetch('/agents/');
        
        const prop = properties.find(p => p.property_id === propId);
        if (!prop) {
            document.getElementById('details-page').innerHTML = '<div style="text-align:center;padding:5rem;">Property not found. <a href="properties.html" class="text-accent">Go back</a></div>';
            return;
        }
        
        // Populate layout fields
        document.getElementById('details-title').textContent = prop.property_title;
        document.getElementById('details-price').textContent = `₹${prop.price.toLocaleString('en-IN')}`;
        document.getElementById('details-location').textContent = `📍 ${prop.location}`;
        document.getElementById('details-status-badge').className = `badge badge-${prop.status.toLowerCase()}`;
        document.getElementById('details-status-badge').textContent = prop.status;
        
        document.getElementById('spec-beds').textContent = `${prop.bedrooms} Bedrooms`;
        document.getElementById('spec-baths').textContent = `${prop.bathrooms} Bathrooms`;
        document.getElementById('spec-area').textContent = `${prop.area_sqft} sqft`;
        document.getElementById('spec-type').textContent = prop.property_type;
        
        // Setup Schedule & Inquiry Redirect Links
        document.getElementById('btn-schedule-visit').href = `bookings.html?property_title=${encodeURIComponent(prop.property_title)}`;
        document.getElementById('btn-send-inquiry').href = `inquiries.html?property_title=${encodeURIComponent(prop.property_title)}`;
        
        // Build Carousel Images (Bonus Feature: Gallery)
        // Since database stores 1 image_url, we will augment it with mock premium details pictures
        const backupImg = 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80';
        const img1 = prop.image_url || backupImg;
        const img2 = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80';
        const img3 = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80';
        
        const slidesContainer = document.getElementById('carousel-viewport');
        const dotsContainer = document.getElementById('carousel-dots');
        
        const images = [img1, img2, img3];
        slidesContainer.innerHTML = '';
        dotsContainer.innerHTML = '';
        carouselSlides = [];
        
        images.forEach((imgSrc, idx) => {
            const slide = document.createElement('div');
            slide.className = `carousel-slide ${idx === 0 ? 'active' : ''}`;
            slide.innerHTML = `<img src="${imgSrc}" onerror="this.src='${backupImg}'" alt="Gallery image">`;
            slidesContainer.appendChild(slide);
            carouselSlides.push(slide);
            
            const dot = document.createElement('span');
            dot.className = `dot ${idx === 0 ? 'active' : ''}`;
            dot.addEventListener('click', () => showSlide(idx));
            dotsContainer.appendChild(dot);
        });
        
        // Google Maps Embed (Bonus Feature)
        const mapFrame = document.getElementById('map-iframe');
        if (mapFrame) {
            mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(prop.location)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
        }
        
        // Associated Agent Details
        // Match a random agent or pick one matching property specs if available
        const agent = agents[prop.property_id % agents.length] || agents[0];
        if (agent) {
            document.getElementById('agent-avatar-char').textContent = agent.agent_name.charAt(0);
            document.getElementById('agent-name').textContent = agent.agent_name;
            document.getElementById('agent-exp').textContent = `${agent.experience} Years Experience`;
            document.getElementById('agent-special').textContent = agent.specialization;
            document.getElementById('agent-phone').textContent = `📞 Phone: ${agent.phone}`;
            document.getElementById('agent-email').textContent = `✉️ Email: ${agent.email}`;
            
            // Prop details Schedule Visit & Inquiry can carry agent name
            document.getElementById('btn-schedule-visit').href += `&agent_name=${encodeURIComponent(agent.agent_name)}`;
        }
        
    } catch (err) {
        console.error(err);
    }
}

function showSlide(index) {
    if (index >= carouselSlides.length) index = 0;
    if (index < 0) index = carouselSlides.length - 1;
    
    carouselSlides.forEach(slide => slide.classList.remove('active'));
    const dots = document.querySelectorAll('.carousel-dots .dot');
    dots.forEach(dot => dot.classList.remove('active'));
    
    carouselSlides[index].classList.add('active');
    dots[index].classList.add('active');
    carouselIndex = index;
}

function nextSlide() {
    showSlide(carouselIndex + 1);
}

function prevSlide() {
    showSlide(carouselIndex - 1);
}

// ==========================================================================
// PROPERTY COMPARISON BAR & MODAL (BONUS FEATURE)
// ==========================================================================
function updateCompareBar() {
    const bar = document.getElementById('compare-bar');
    const container = document.getElementById('compare-items');
    if (!bar) return;
    
    const list = getComparisonList();
    if (list.length === 0) {
        bar.classList.remove('active');
        return;
    }
    
    bar.classList.add('active');
    container.innerHTML = '';
    
    list.forEach(prop => {
        const item = document.createElement('div');
        item.className = 'compare-item';
        item.innerHTML = `
            <img src="${prop.image_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80'}" onerror="this.src='https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80'">
            <span>${prop.property_title}</span>
            <span class="compare-remove" onclick="handleRemoveCompare(${prop.property_id})">×</span>
        `;
        container.appendChild(item);
    });
}

function handleRemoveCompare(id) {
    const list = getComparisonList();
    const updated = list.filter(p => p.property_id !== id);
    localStorage.setItem('propertyCompare', JSON.stringify(updated));
    updateCompareBar();
    
    // Uncheck corresponding checkbox if on listings page
    const checkbox = document.getElementById(`comp-${id}`);
    if (checkbox) checkbox.checked = false;
}

function openComparisonModal() {
    const modal = document.getElementById('comparison-modal');
    const tableBody = document.getElementById('comparison-table-body');
    if (!modal) return;
    
    const list = getComparisonList();
    if (list.length < 2) {
        alert("Select at least 2 properties to compare.");
        return;
    }
    
    // Construct columns
    let headersHTML = '<th>Attributes</th>';
    let titleHTML = '<td>Title</td>';
    let priceHTML = '<td>Price</td>';
    let typeHTML = '<td>Type</td>';
    let locationHTML = '<td>Location</td>';
    let bedsHTML = '<td>Bedrooms</td>';
    let bathsHTML = '<td>Bathrooms</td>';
    let areaHTML = '<td>Area (sqft)</td>';
    let statusHTML = '<td>Status</td>';
    
    list.forEach(p => {
        headersHTML += `<th>${p.property_title}</th>`;
        titleHTML += `<td><strong>${p.property_title}</strong></td>`;
        priceHTML += `<td>₹${p.price.toLocaleString('en-IN')}</td>`;
        typeHTML += `<td>${p.property_type}</td>`;
        locationHTML += `<td>${p.location}</td>`;
        bedsHTML += `<td>${p.bedrooms}</td>`;
        bathsHTML += `<td>${p.bathrooms}</td>`;
        areaHTML += `<td>${p.area_sqft} sqft</td>`;
        statusHTML += `<td><span class="badge badge-${p.status.toLowerCase()}">${p.status}</span></td>`;
    });
    
    document.getElementById('comparison-headers').innerHTML = headersHTML;
    
    tableBody.innerHTML = `
        <tr>${titleHTML}</tr>
        <tr>${priceHTML}</tr>
        <tr>${typeHTML}</tr>
        <tr>${locationHTML}</tr>
        <tr>${bedsHTML}</tr>
        <tr>${bathsHTML}</tr>
        <tr>${areaHTML}</tr>
        <tr>${statusHTML}</tr>
    `;
    
    modal.classList.add('active');
}

function closeComparisonModal() {
    document.getElementById('comparison-modal')?.classList.remove('active');
}

function clearComparison() {
    localStorage.setItem('propertyCompare', JSON.stringify([]));
    updateCompareBar();
    
    // Uncheck all compare check boxes on listings page
    const checkboxes = document.querySelectorAll('input[type="checkbox"][id^="comp-"]');
    checkboxes.forEach(c => c.checked = false);
}

// ==========================================================================
// VISIT BOOKINGS LOGIC
// ==========================================================================
async function initBookingsPage() {
    const user = getCurrentUser();
    if (!user) {
        alert("Please login as a customer to schedule visits.");
        window.location.href = 'login.html';
        return;
    }
    
    const form = document.getElementById('booking-form');
    if (!form) return;
    
    // Load pre-filled search params
    const params = new URLSearchParams(window.location.search);
    const propTitle = params.get('property_title');
    const agentName = params.get('agent_name');
    
    if (propTitle) document.getElementById('book-property').value = propTitle;
    
    // Load agents list in dropdown
    const agentSelect = document.getElementById('book-agent');
    try {
        const agents = await apiFetch('/agents/');
        agentSelect.innerHTML = '<option value="">Select Agent</option>';
        agents.forEach(a => {
            const opt = document.createElement('option');
            opt.value = a.agent_name;
            opt.textContent = `${a.agent_name} (${a.specialization})`;
            if (agentName && a.agent_name === agentName) {
                opt.selected = true;
            }
            agentSelect.appendChild(opt);
        });
    } catch (err) {
        console.error("Error fetching agents:", err);
    }
    
    // Load bookings history
    loadUserBookingsHistory(user.full_name);
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const customer_name = user.full_name;
        const property_title = document.getElementById('book-property').value;
        const visit_date = document.getElementById('book-date').value;
        const visit_time = document.getElementById('book-time').value;
        const agent_name = agentSelect.value;
        
        if (!agent_name) {
            alert("Please select an agent.");
            return;
        }
        
        try {
            const payload = {
                customer_name,
                property_title,
                visit_date,
                visit_time,
                agent_name,
                booking_status: 'Scheduled'
            };
            
            await apiFetch('/bookings/add/', {
                method: 'POST',
                body: payload
            });
            
            alert("Booking scheduled successfully!");
            form.reset();
            loadUserBookingsHistory(customer_name);
        } catch (err) {
            alert(`Failed to book visit: ${err.message}`);
        }
    });
}

async function loadUserBookingsHistory(customerName) {
    const listElement = document.getElementById('bookings-history-list');
    if (!listElement) return;
    
    try {
        listElement.innerHTML = '<div>Loading booking history...</div>';
        const bookings = await apiFetch('/bookings/');
        const userBookings = bookings.filter(b => b.customer_name === customerName);
        
        if (userBookings.length === 0) {
            listElement.innerHTML = '<div style="color:var(--text-secondary);">No scheduled visits found.</div>';
            return;
        }
        
        listElement.innerHTML = '';
        userBookings.forEach(b => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-item-header">
                    <span>🏠 ${b.property_title}</span>
                    <span class="badge badge-${b.booking_status.toLowerCase()}">${b.booking_status}</span>
                </div>
                <div style="font-size:0.8rem;color:var(--text-secondary);">
                    📅 Date: ${b.visit_date} | ⏰ Time: ${b.visit_time}
                </div>
                <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.3rem;">
                    🤵 Assigned Agent: ${b.agent_name}
                </div>
            `;
            listElement.appendChild(item);
        });
    } catch (err) {
        listElement.innerHTML = `<div style="color:var(--danger);">Error loading history: ${err.message}</div>`;
    }
}

// ==========================================================================
// INQUIRIES LOGIC
// ==========================================================================
async function initInquiriesPage() {
    const user = getCurrentUser();
    if (!user) {
        alert("Please login as a customer to submit inquiries.");
        window.location.href = 'login.html';
        return;
    }
    
    const form = document.getElementById('inquiry-form');
    if (!form) return;
    
    const params = new URLSearchParams(window.location.search);
    const propTitle = params.get('property_title');
    if (propTitle) document.getElementById('inq-property').value = propTitle;
    
    // Load history
    loadUserInquiryHistory(user.full_name);
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const customer_name = user.full_name;
        const property_title = document.getElementById('inq-property').value;
        const message = document.getElementById('inq-message').value;
        const inquiry_date = new Date().toISOString().split('T')[0]; // Current YYYY-MM-DD
        
        try {
            const payload = {
                customer_name,
                property_title,
                message,
                inquiry_date,
                response_status: 'Pending'
            };
            
            await apiFetch('/inquiries/add/', {
                method: 'POST',
                body: payload
            });
            
            alert("Inquiry submitted successfully!");
            form.reset();
            loadUserInquiryHistory(customer_name);
        } catch (err) {
            alert(`Failed to submit inquiry: ${err.message}`);
        }
    });
}

async function loadUserInquiryHistory(customerName) {
    const listElement = document.getElementById('inquiries-history-list');
    if (!listElement) return;
    
    try {
        listElement.innerHTML = '<div>Loading inquiry history...</div>';
        const inquiries = await apiFetch('/inquiries/');
        const userInquiries = inquiries.filter(i => i.customer_name === customerName);
        
        if (userInquiries.length === 0) {
            listElement.innerHTML = '<div style="color:var(--text-secondary);">No submitted inquiries found.</div>';
            return;
        }
        
        listElement.innerHTML = '';
        userInquiries.forEach(inq => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-item-header">
                    <span>💬 ${inq.property_title}</span>
                    <span class="badge badge-${inq.response_status.toLowerCase()}">${inq.response_status}</span>
                </div>
                <div style="font-style:italic;margin:0.5rem 0;color:var(--text-primary);">
                    "${inq.message}"
                </div>
                <div style="font-size:0.75rem;color:var(--text-muted);">
                    📅 Submitted: ${inq.inquiry_date}
                </div>
            `;
            listElement.appendChild(item);
        });
    } catch (err) {
        listElement.innerHTML = `<div style="color:var(--danger);">Error loading history: ${err.message}</div>`;
    }
}

// ==========================================================================
// CUSTOMER DASHBOARD LOGIC
// ==========================================================================
async function initCustomerDashboardPage() {
    const user = getCurrentUser();
    const role = getUserRole();
    if (!user || role !== 'customer') {
        alert("Please login as a customer to view dashboard.");
        window.location.href = 'login.html';
        return;
    }
    
    document.getElementById('dash-cust-name').textContent = user.full_name;
    document.getElementById('dash-cust-email').textContent = user.email;
    document.getElementById('dash-cust-phone').textContent = `📞 ${user.phone}`;
    document.getElementById('dash-cust-city').textContent = `📍 City: ${user.city}`;
    
    // Load Customer Bookings
    const bookingList = document.getElementById('dash-bookings-list');
    try {
        const bookings = await apiFetch('/bookings/');
        const myBookings = bookings.filter(b => b.customer_name === user.full_name);
        
        if (myBookings.length === 0) {
            bookingList.innerHTML = '<div style="color:var(--text-secondary);">No property visits scheduled.</div>';
        } else {
            bookingList.innerHTML = '';
            myBookings.forEach(b => {
                const row = document.createElement('div');
                row.className = 'history-item';
                row.innerHTML = `
                    <div class="history-item-header">
                        <span>🏡 ${b.property_title}</span>
                        <span class="badge badge-${b.booking_status.toLowerCase()}">${b.booking_status}</span>
                    </div>
                    <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.4rem;">
                        📅 Date: ${b.visit_date} | ⏰ Time: ${b.visit_time} | Agent: ${b.agent_name}
                    </div>
                `;
                bookingList.appendChild(row);
            });
        }
    } catch (err) {
        bookingList.innerHTML = `<div style="color:var(--danger);">Error loading bookings: ${err.message}</div>`;
    }
    
    // Load Customer Inquiries
    const inquiryList = document.getElementById('dash-inquiries-list');
    try {
        const inquiries = await apiFetch('/inquiries/');
        const myInquiries = inquiries.filter(i => i.customer_name === user.full_name);
        
        if (myInquiries.length === 0) {
            inquiryList.innerHTML = '<div style="color:var(--text-secondary);">No inquiries found.</div>';
        } else {
            inquiryList.innerHTML = '';
            myInquiries.forEach(i => {
                const row = document.createElement('div');
                row.className = 'history-item';
                row.innerHTML = `
                    <div class="history-item-header">
                        <span>💬 ${i.property_title}</span>
                        <span class="badge badge-${i.response_status.toLowerCase()}">${i.response_status}</span>
                    </div>
                    <p style="margin:0.4rem 0;font-style:italic;">"${i.message}"</p>
                    <div style="font-size:0.75rem;color:var(--text-muted);">Date: ${i.inquiry_date}</div>
                `;
                inquiryList.appendChild(row);
            });
        }
    } catch (err) {
        inquiryList.innerHTML = `<div style="color:var(--danger);">Error loading inquiries: ${err.message}</div>`;
    }
    
    // Load Wishlisted Properties
    const wishListGrid = document.getElementById('dash-wishlist-grid');
    const myWishlistIds = getWishlist();
    
    try {
        const properties = await apiFetch('/properties/');
        const wishlistedProps = properties.filter(p => myWishlistIds.includes(p.property_id));
        
        if (wishlistedProps.length === 0) {
            wishListGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);padding:2rem;">No saved properties.</div>';
        } else {
            wishListGrid.innerHTML = '';
            wishlistedProps.forEach(p => {
                wishListGrid.appendChild(createPropertyCard(p));
            });
        }
    } catch (err) {
        wishListGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--danger);">Error loading saved properties.</div>`;
    }
    
    // Load Purchased/Rented properties list (e.g. properties whose status is Sold or Rented and user had visited/mock transactions)
    const txList = document.getElementById('dash-transactions-list');
    try {
        const properties = await apiFetch('/properties/');
        const myTransactions = properties.filter(p => p.status === 'Sold' || p.status === 'Rented').slice(0, 2);
        
        if (myTransactions.length === 0) {
            txList.innerHTML = '<div style="color:var(--text-secondary);">No purchased or rented properties record.</div>';
        } else {
            txList.innerHTML = '';
            myTransactions.forEach(p => {
                const item = document.createElement('div');
                item.className = 'history-item';
                item.innerHTML = `
                    <div class="history-item-header">
                        <span>🏡 ${p.property_title}</span>
                        <span class="badge badge-${p.status.toLowerCase()}">${p.status}</span>
                    </div>
                    <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.4rem;">
                        📍 Location: ${p.location} | Price: ₹${p.price.toLocaleString('en-IN')} | Type: ${p.property_type}
                    </div>
                `;
                txList.appendChild(item);
            });
        }
    } catch (err) {
        txList.innerHTML = `<div style="color:var(--danger);">Error loading transactions: ${err.message}</div>`;
    }
}

// ==========================================================================
// ADMIN DASHBOARD CRUD LOGIC
// ==========================================================================
let adminCurrentTab = 'customers';

function initAdminDashboardPage() {
    const role = getUserRole();
    if (role !== 'admin') {
        alert("Access Denied: Administrators only.");
        window.location.href = 'login.html';
        return;
    }
    
    // Tab switching
    const tabBtns = document.querySelectorAll('.dashboard-tabs .tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Toggle panel visibility
            const targetTab = btn.dataset.tab;
            adminCurrentTab = targetTab;
            
            const panels = document.querySelectorAll('.dashboard-panel');
            panels.forEach(p => p.classList.remove('active'));
            document.getElementById(`panel-${targetTab}`).classList.add('active');
            
            loadAdminTabContent(targetTab);
        });
    });
    
    // Load initial tab (customers)
    loadAdminTabContent('customers');
}

// Load data into corresponding table
async function loadAdminTabContent(tab) {
    const tableBody = document.getElementById(`table-${tab}-body`);
    if (!tableBody) return;
    
    tableBody.innerHTML = `<tr><td colspan="10" style="text-align:center;">Loading records...</td></tr>`;
    
    try {
        if (tab === 'customers') {
            const data = await apiFetch('/customers/');
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No customers found.</td></tr>`;
                return;
            }
            data.forEach(c => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${c.customer_id}</td>
                    <td><strong>${c.full_name}</strong></td>
                    <td>${c.email}</td>
                    <td>${c.phone}</td>
                    <td>${c.city}</td>
                    <td class="actions-cell">
                        <button class="btn btn-secondary btn-sm" onclick="openEditCustomerModal(${JSON.stringify(c).replace(/"/g, '&quot;')})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="handleDeleteRecord('/customers/delete/${c.customer_id}/', 'customers')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        } 
        
        else if (tab === 'properties') {
            const data = await apiFetch('/properties/');
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No properties found.</td></tr>`;
                return;
            }
            data.forEach(p => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${p.property_id}</td>
                    <td><strong>${p.property_title}</strong></td>
                    <td>${p.property_type}</td>
                    <td>${p.location}</td>
                    <td>₹${p.price.toLocaleString('en-IN')}</td>
                    <td>${p.bedrooms}B / ${p.bathrooms}B</td>
                    <td><span class="badge badge-${p.status.toLowerCase()}">${p.status}</span></td>
                    <td class="actions-cell">
                        <button class="btn btn-secondary btn-sm" onclick="openEditPropertyModal(${JSON.stringify(p).replace(/"/g, '&quot;')})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="handleDeleteRecord('/properties/delete/${p.property_id}/', 'properties')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
        
        else if (tab === 'agents') {
            const data = await apiFetch('/agents/');
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No agents found.</td></tr>`;
                return;
            }
            data.forEach(a => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${a.agent_id}</td>
                    <td><strong>${a.agent_name}</strong></td>
                    <td>${a.phone}</td>
                    <td>${a.email}</td>
                    <td>${a.experience} Years</td>
                    <td>${a.specialization}</td>
                    <td class="actions-cell">
                        <button class="btn btn-secondary btn-sm" onclick="openEditAgentModal(${JSON.stringify(a).replace(/"/g, '&quot;')})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="handleDeleteRecord('/agents/delete/${a.agent_id}/', 'agents')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
        
        else if (tab === 'bookings') {
            const data = await apiFetch('/bookings/');
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No bookings found.</td></tr>`;
                return;
            }
            data.forEach(b => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${b.booking_id}</td>
                    <td><strong>${b.customer_name}</strong></td>
                    <td>${b.property_title}</td>
                    <td>${b.visit_date}</td>
                    <td>${b.visit_time}</td>
                    <td>${b.agent_name}</td>
                    <td><span class="badge badge-${b.booking_status.toLowerCase()}">${b.booking_status}</span></td>
                    <td class="actions-cell">
                        <button class="btn btn-secondary btn-sm" onclick="openEditBookingModal(${JSON.stringify(b).replace(/"/g, '&quot;')})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="handleDeleteRecord('/bookings/delete/${b.booking_id}/', 'bookings')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
        
        else if (tab === 'inquiries') {
            const data = await apiFetch('/inquiries/');
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No inquiries found.</td></tr>`;
                return;
            }
            data.forEach(i => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${i.inquiry_id}</td>
                    <td><strong>${i.customer_name}</strong></td>
                    <td>${i.property_title}</td>
                    <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${i.message}</td>
                    <td>${i.inquiry_date}</td>
                    <td><span class="badge badge-${i.response_status.toLowerCase()}">${i.response_status}</span></td>
                    <td class="actions-cell">
                        <button class="btn btn-secondary btn-sm" onclick="openEditInquiryModal(${JSON.stringify(i).replace(/"/g, '&quot;')})">Respond/Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="handleDeleteRecord('/inquiries/delete/${i.inquiry_id}/', 'inquiries')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
    } catch (err) {
        tableBody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:var(--danger);">Error loading data: ${err.message}</td></tr>`;
    }
}

// Delete Record handler
async function handleDeleteRecord(endpoint, tab) {
    if (!confirm("Are you sure you want to delete this record?")) return;
    try {
        await apiFetch(endpoint, { method: 'DELETE' });
        alert("Record deleted successfully!");
        loadAdminTabContent(tab);
    } catch (err) {
        alert(`Failed to delete record: ${err.message}`);
    }
}

// Modal open/close actions
function closeAdminModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function openAdminModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

// ============ CUSTOMER CREATE/EDIT ============
function openAddCustomerModal() {
    document.getElementById('customer-modal-title').textContent = 'Add Customer';
    document.getElementById('form-customer-id').value = '';
    document.getElementById('form-customer-name').value = '';
    document.getElementById('form-customer-email').value = '';
    document.getElementById('form-customer-phone').value = '';
    document.getElementById('form-customer-city').value = '';
    document.getElementById('form-customer-password').value = '';
    openAdminModal('modal-customer');
}

function openEditCustomerModal(c) {
    document.getElementById('customer-modal-title').textContent = 'Edit Customer';
    document.getElementById('form-customer-id').value = c.customer_id;
    document.getElementById('form-customer-name').value = c.full_name;
    document.getElementById('form-customer-email').value = c.email;
    document.getElementById('form-customer-phone').value = c.phone;
    document.getElementById('form-customer-city').value = c.city;
    document.getElementById('form-customer-password').value = c.password;
    openAdminModal('modal-customer');
}

async function handleCustomerSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('form-customer-id').value;
    const full_name = document.getElementById('form-customer-name').value;
    const email = document.getElementById('form-customer-email').value;
    const phone = document.getElementById('form-customer-phone').value;
    const city = document.getElementById('form-customer-city').value;
    const password = document.getElementById('form-customer-password').value;
    
    const payload = { full_name, email, phone, city, password };
    
    try {
        if (id) {
            // Edit mode
            await apiFetch(`/customers/update/${id}/`, {
                method: 'PUT',
                body: payload
            });
            alert("Customer updated successfully!");
        } else {
            // Add mode
            await apiFetch('/customers/add/', {
                method: 'POST',
                body: payload
            });
            alert("Customer created successfully!");
        }
        closeAdminModal('modal-customer');
        loadAdminTabContent('customers');
    } catch (err) {
        alert(`Error: ${err.message}`);
    }
}

// ============ PROPERTY CREATE/EDIT ============
function openAddPropertyModal() {
    document.getElementById('property-modal-title').textContent = 'Add Property';
    document.getElementById('form-property-id').value = '';
    document.getElementById('form-property-title').value = '';
    document.getElementById('form-property-type').value = 'Apartment';
    document.getElementById('form-property-location').value = '';
    document.getElementById('form-property-price').value = '';
    document.getElementById('form-property-beds').value = '';
    document.getElementById('form-property-baths').value = '';
    document.getElementById('form-property-area').value = '';
    document.getElementById('form-property-status').value = 'Available';
    document.getElementById('form-property-img').value = '';
    openAdminModal('modal-property');
}

function openEditPropertyModal(p) {
    document.getElementById('property-modal-title').textContent = 'Edit Property';
    document.getElementById('form-property-id').value = p.property_id;
    document.getElementById('form-property-title').value = p.property_title;
    document.getElementById('form-property-type').value = p.property_type;
    document.getElementById('form-property-location').value = p.location;
    document.getElementById('form-property-price').value = p.price;
    document.getElementById('form-property-beds').value = p.bedrooms;
    document.getElementById('form-property-baths').value = p.bathrooms;
    document.getElementById('form-property-area').value = p.area_sqft;
    document.getElementById('form-property-status').value = p.status;
    document.getElementById('form-property-img').value = p.image_url;
    openAdminModal('modal-property');
}

async function handlePropertySubmit(event) {
    event.preventDefault();
    const id = document.getElementById('form-property-id').value;
    const property_title = document.getElementById('form-property-title').value;
    const property_type = document.getElementById('form-property-type').value;
    const location = document.getElementById('form-property-location').value;
    const price = parseFloat(document.getElementById('form-property-price').value);
    const bedrooms = parseInt(document.getElementById('form-property-beds').value);
    const bathrooms = parseInt(document.getElementById('form-property-baths').value);
    const area_sqft = parseFloat(document.getElementById('form-property-area').value);
    const status = document.getElementById('form-property-status').value;
    const image_url = document.getElementById('form-property-img').value;
    
    const payload = { property_title, property_type, location, price, bedrooms, bathrooms, area_sqft, status, image_url };
    
    try {
        if (id) {
            await apiFetch(`/properties/update/${id}/`, {
                method: 'PUT',
                body: payload
            });
            alert("Property updated successfully!");
        } else {
            await apiFetch('/properties/add/', {
                method: 'POST',
                body: payload
            });
            alert("Property added successfully!");
        }
        closeAdminModal('modal-property');
        loadAdminTabContent('properties');
    } catch (err) {
        alert(`Error: ${err.message}`);
    }
}

// ============ AGENT CREATE/EDIT ============
function openAddAgentModal() {
    document.getElementById('agent-modal-title').textContent = 'Add Agent';
    document.getElementById('form-agent-id').value = '';
    document.getElementById('form-agent-name').value = '';
    document.getElementById('form-agent-phone').value = '';
    document.getElementById('form-agent-email').value = '';
    document.getElementById('form-agent-exp').value = '';
    document.getElementById('form-agent-special').value = '';
    openAdminModal('modal-agent');
}

function openEditAgentModal(a) {
    document.getElementById('agent-modal-title').textContent = 'Edit Agent';
    document.getElementById('form-agent-id').value = a.agent_id;
    document.getElementById('form-agent-name').value = a.agent_name;
    document.getElementById('form-agent-phone').value = a.phone;
    document.getElementById('form-agent-email').value = a.email;
    document.getElementById('form-agent-exp').value = a.experience;
    document.getElementById('form-agent-special').value = a.specialization;
    openAdminModal('modal-agent');
}

async function handleAgentSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('form-agent-id').value;
    const agent_name = document.getElementById('form-agent-name').value;
    const phone = document.getElementById('form-agent-phone').value;
    const email = document.getElementById('form-agent-email').value;
    const experience = parseInt(document.getElementById('form-agent-exp').value);
    const specialization = document.getElementById('form-agent-special').value;
    
    const payload = { agent_name, phone, email, experience, specialization };
    
    try {
        if (id) {
            await apiFetch(`/agents/update/${id}/`, {
                method: 'PUT',
                body: payload
            });
            alert("Agent updated successfully!");
        } else {
            await apiFetch('/agents/add/', {
                method: 'POST',
                body: payload
            });
            alert("Agent added successfully!");
        }
        closeAdminModal('modal-agent');
        loadAdminTabContent('agents');
    } catch (err) {
        alert(`Error: ${err.message}`);
    }
}

// ============ BOOKING CREATE/EDIT ============
async function openAddBookingModal() {
    document.getElementById('booking-modal-title').textContent = 'Create Booking';
    document.getElementById('form-booking-id').value = '';
    document.getElementById('form-booking-customer').value = '';
    document.getElementById('form-booking-property').value = '';
    document.getElementById('form-booking-date').value = '';
    document.getElementById('form-booking-time').value = '';
    document.getElementById('form-booking-status').value = 'Scheduled';
    
    const agentSelect = document.getElementById('form-booking-agent');
    try {
        const agents = await apiFetch('/agents/');
        agentSelect.innerHTML = '<option value="">Select Agent</option>';
        agents.forEach(a => {
            agentSelect.innerHTML += `<option value="${a.agent_name}">${a.agent_name}</option>`;
        });
    } catch (err) { console.error(err); }
    
    openAdminModal('modal-booking');
}

async function openEditBookingModal(b) {
    document.getElementById('booking-modal-title').textContent = 'Edit Booking';
    document.getElementById('form-booking-id').value = b.booking_id;
    document.getElementById('form-booking-customer').value = b.customer_name;
    document.getElementById('form-booking-property').value = b.property_title;
    document.getElementById('form-booking-date').value = b.visit_date;
    document.getElementById('form-booking-time').value = b.visit_time;
    document.getElementById('form-booking-status').value = b.booking_status;
    
    const agentSelect = document.getElementById('form-booking-agent');
    try {
        const agents = await apiFetch('/agents/');
        agentSelect.innerHTML = '<option value="">Select Agent</option>';
        agents.forEach(a => {
            const isSelected = a.agent_name === b.agent_name ? 'selected' : '';
            agentSelect.innerHTML += `<option value="${a.agent_name}" ${isSelected}>${a.agent_name}</option>`;
        });
    } catch (err) { console.error(err); }
    
    openAdminModal('modal-booking');
}

async function handleBookingSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('form-booking-id').value;
    const customer_name = document.getElementById('form-booking-customer').value;
    const property_title = document.getElementById('form-booking-property').value;
    const visit_date = document.getElementById('form-booking-date').value;
    const visit_time = document.getElementById('form-booking-time').value;
    const agent_name = document.getElementById('form-booking-agent').value;
    const booking_status = document.getElementById('form-booking-status').value;
    
    if (!agent_name) {
        alert("Please select an agent.");
        return;
    }
    
    const payload = { customer_name, property_title, visit_date, visit_time, agent_name, booking_status };
    
    try {
        if (id) {
            await apiFetch(`/bookings/update/${id}/`, {
                method: 'PUT',
                body: payload
            });
            alert("Booking updated successfully!");
        } else {
            await apiFetch('/bookings/add/', {
                method: 'POST',
                body: payload
            });
            alert("Booking created successfully!");
        }
        closeAdminModal('modal-booking');
        loadAdminTabContent('bookings');
    } catch (err) {
        alert(`Error: ${err.message}`);
    }
}

// ============ INQUIRY RESPOND/EDIT ============
function openEditInquiryModal(i) {
    document.getElementById('form-inquiry-id').value = i.inquiry_id;
    document.getElementById('form-inquiry-customer').value = i.customer_name;
    document.getElementById('form-inquiry-property').value = i.property_title;
    document.getElementById('form-inquiry-message').value = i.message;
    document.getElementById('form-inquiry-date').value = i.inquiry_date;
    document.getElementById('form-inquiry-status').value = i.response_status;
    openAdminModal('modal-inquiry');
}

async function handleInquirySubmit(event) {
    event.preventDefault();
    const id = document.getElementById('form-inquiry-id').value;
    const customer_name = document.getElementById('form-inquiry-customer').value;
    const property_title = document.getElementById('form-inquiry-property').value;
    const message = document.getElementById('form-inquiry-message').value;
    const inquiry_date = document.getElementById('form-inquiry-date').value;
    const response_status = document.getElementById('form-inquiry-status').value;
    
    const payload = { customer_name, property_title, message, inquiry_date, response_status };
    
    try {
        await apiFetch(`/inquiries/update/${id}/`, {
            method: 'PUT',
            body: payload
        });
        alert("Inquiry status updated!");
        closeAdminModal('modal-inquiry');
        loadAdminTabContent('inquiries');
    } catch (err) {
        alert(`Error: ${err.message}`);
    }
}

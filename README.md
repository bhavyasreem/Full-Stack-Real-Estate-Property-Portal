# Real Estate Property Portal

A premium Full-Stack Real Estate Property Portal that allows property owners and administrators to list properties, manage agents, review bookings, and respond to inquiries, while enabling customers to browse, search, wishlist, compare properties, and book inspection visits.

This portal has been built as part of the **Python-FSD Major Project 18** submission.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, Vanilla CSS3 (Custom design system, glassmorphism UI), Vanilla JavaScript (ES6+), Fetch API.
- **Backend**: Django (Function-Based Views, Custom JSON serialization).
- **Database**: MongoDB Atlas (Connected via PyMongo with safe environment variables in `.env`).

---

## 🚀 Features

### Customer Features
- **Account Registration & Authentication**: Simple customer login/registration forms.
- **Property Search & Filters (Bonus)**: Advanced real-time search filtering properties by city, type, price ranges, and status.
- **Wishlist Management (Bonus)**: Interactive bookmarking capability stored locally.
- **Side-by-Side Property Comparison (Bonus)**: Interactive comparison table matching bedrooms, bathrooms, type, area, price, and status for up to 3 properties.
- **Interactive Google Maps (Bonus)**: Responsive Google Maps iframe rendering on property details page matching location coordinates.
- **Visit Booking**: Easy guided site-visit scheduler with agent selector.
- **Inquiry Portal**: Ask questions, submit feedback, and track response statuses in real-time.
- **Customer Dashboard**: Centralized tracker displaying saved items, visit logs, and active inquiry histories.

### Admin Features
- **Complete CRUD Dashboards**: Administrative panel to add, read, update, and delete entries for:
  - Customers
  - Properties
  - Agents
  - Bookings
  - Inquiries
- **Interactive Forms & Modals**: Clean administrative overlays to update status tags (e.g. marking properties as *Sold*, bookings as *Completed*, inquiries as *Closed*).

---

## 📂 Project Structure

```
RealEstatePropertyPortal/
│
├── Backend/
│   ├── core/                  # Django project root settings and routing
│   │   ├── settings.py        # Configured with CORS allowed origins
│   │   ├── urls.py            # Roots all API paths to Backend/urls.py
│   │   └── wsgi.py
│   ├── .env                   # Safely stores MongoDB Atlas connection URI
│   ├── db.py                  # PyMongo client initiation & sequential ID helper
│   ├── views.py               # 20 Function-Based REST API endpoints + Auth views
│   ├── urls.py                # REST API endpoints routing mapping
│   └── manage.py              # Django entry point
│
└── Frontend/
    ├── index.html             # Homepage featuring Hero and Featured Grid
    ├── login.html             # Auth portal (supports Customer/Admin logins)
    ├── register.html          # Registration form
    ├── properties.html        # Catalog listing page with Advanced Filters
    ├── property_details.html  # Carousel gallery, Maps, and CTAs details page
    ├── bookings.html          # Booking form & scheduled history list
    ├── inquiries.html         # Inquiry submission & ticket history
    ├── customer_dashboard.html# Wishlist & customer activities panel
    ├── admin_dashboard.html   # Main management dashboard (full tabbed CRUD)
    ├── style.css              # Custom premium stylesheet (slate theme, glassmorphism)
    └── script.js              # Fetch requests controller, state manager, and DOM routing
```

---

## 🔌 API Reference (20 REST endpoints)

### 1. Customer Management (`/customers/`)
- `POST /customers/login/` - Login verification.
- `POST /customers/add/` - Create a customer.
- `GET /customers/` - Retrieve all customers.
- `PUT /customers/update/<id>/` - Edit a customer's details.
- `DELETE /customers/delete/<id>/` - Delete a customer.

### 2. Property Management (`/properties/`)
- `POST /properties/add/` - Add new property listing.
- `GET /properties/` - Retrieve all property listings.
- `PUT /properties/update/<id>/` - Edit a property listing.
- `DELETE /properties/delete/<id>/` - Delete a property listing.

### 3. Agent Management (`/agents/`)
- `POST /agents/add/` - Register an agent.
- `GET /agents/` - Retrieve all agents.
- `PUT /agents/update/<id>/` - Edit agent record.
- `DELETE /agents/delete/<id>/` - Delete agent record.

### 4. Visit Bookings (`/bookings/`)
- `POST /bookings/add/` - Schedule a visit booking.
- `GET /bookings/` - Retrieve all bookings.
- `PUT /bookings/update/<id>/` - Edit booking (reschedule/complete/cancel).
- `DELETE /bookings/delete/<id>/` - Cancel/Delete booking.

### 5. Inquiry Management (`/inquiries/`)
- `POST /inquiries/add/` - Submit a property inquiry.
- `GET /inquiries/` - Retrieve all inquiries.
- `PUT /inquiries/update/<id>/` - Respond or change inquiry status.
- `DELETE /inquiries/delete/<id>/` - Delete inquiry logs.

---

## ⚙️ Local Setup and Installation

### 1. Prerequisite Installations
Ensure Python and `pip` are installed on your machine. Install backend dependencies:
```bash
pip install django pymongo dnspython python-dotenv django-cors-headers
```

### 2. Configure Environment Variables
Inside the `Backend/` directory, create/edit a `.env` file and insert your connection URI:
```env

```

### 3. Database Seeding (Optional)
To populate MongoDB Atlas with standard testing records and properties, you can execute the test seeder script:
```bash
python -c "import urllib.request; exec(urllib.request.urlopen('https://gist.githubusercontent.com/...').read())" # or run local scratch seed scripts.
```

### 4. Running Backend Server
From the `Backend/` folder, start the Django development server:
```bash
python manage.py runserver
```
The REST API server will run at `http://127.0.0.1:8000/`.

### 5. Running Frontend
From the `Frontend/` folder, run a local server to prevent browser CORS request blocks:
```bash
python -m http.server 3000
```
Open **`http://localhost:3000/index.html`** in your browser to start browsing properties!

---

## 🧪 Sample Testing Credentials

- **Admin Account**:
  - **Email**: `admin@realestate.com`
  - **Password**: `admin123`
- **Customer Account**:
  - **Email**: `rahul@gmail.com`
  - **Password**: `rahul123`

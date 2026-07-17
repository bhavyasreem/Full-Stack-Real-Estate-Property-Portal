from django.urls import path
import views

urlpatterns = [
    # Customer routes
    path('customers/login/', views.login_customer, name='login_customer'),
    path('customers/add/', views.add_customer, name='add_customer'),
    path('customers/', views.get_customers, name='get_customers'),
    path('customers/update/<int:id>/', views.update_customer, name='update_customer'),
    path('customers/delete/<int:id>/', views.delete_customer, name='delete_customer'),
    
    # Property routes
    path('properties/add/', views.add_property, name='add_property'),
    path('properties/', views.get_properties, name='get_properties'),
    path('properties/update/<int:id>/', views.update_property, name='update_property'),
    path('properties/delete/<int:id>/', views.delete_property, name='delete_property'),
    
    # Agent routes
    path('agents/add/', views.add_agent, name='add_agent'),
    path('agents/', views.get_agents, name='get_agents'),
    path('agents/update/<int:id>/', views.update_agent, name='update_agent'),
    path('agents/delete/<int:id>/', views.delete_agent, name='delete_agent'),
    
    # Booking routes
    path('bookings/add/', views.add_booking, name='add_booking'),
    path('bookings/', views.get_bookings, name='get_bookings'),
    path('bookings/update/<int:id>/', views.update_booking, name='update_booking'),
    path('bookings/delete/<int:id>/', views.delete_booking, name='delete_booking'),
    
    # Inquiry routes
    path('inquiries/add/', views.add_inquiry, name='add_inquiry'),
    path('inquiries/', views.get_inquiries, name='get_inquiries'),
    path('inquiries/update/<int:id>/', views.update_inquiry, name='update_inquiry'),
    path('inquiries/delete/<int:id>/', views.delete_inquiry, name='delete_inquiry'),
]

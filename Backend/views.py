import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from db import (
    customers_col, properties_col, agents_col, bookings_col, inquiries_col,
    get_next_sequence_value
)

def serialize_mongo_doc(doc):
    if doc is None:
        return None
    doc = dict(doc)
    if '_id' in doc:
        doc['_id'] = str(doc['_id'])
    return doc

def serialize_mongo_docs(cursor):
    return [serialize_mongo_doc(doc) for doc in cursor]

# ================= CUSTOMER MANAGEMENT =================

@csrf_exempt
def login_customer(request):
    """
    Endpoint: POST /customers/login/
    Authenticates customer or admin.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        if not email or not password:
            return JsonResponse({'error': 'Email and password are required'}, status=400)
        
        # Check Admin credentials
        if email == 'admin@realestate.com' and password == 'admin123':
            return JsonResponse({
                'message': 'Admin login successful',
                'role': 'admin',
                'user': {
                    'full_name': 'Administrator',
                    'email': 'admin@realestate.com',
                    'role': 'admin'
                }
            }, status=200)
        
        # Check Customer credentials
        customer = customers_col.find_one({'email': email, 'password': password})
        if not customer:
            return JsonResponse({'error': 'Invalid email or password'}, status=401)
        
        return JsonResponse({
            'message': 'Login successful',
            'role': 'customer',
            'user': serialize_mongo_doc(customer)
        }, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def add_customer(request):
    """
    Endpoint: POST /customers/add/
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        required = ['full_name', 'email', 'phone', 'city', 'password']
        for field in required:
            if field not in data:
                return JsonResponse({'error': f'Missing required field: {field}'}, status=400)
        
        # Check if email exists
        if customers_col.find_one({'email': data['email']}):
            return JsonResponse({'error': 'Email already registered'}, status=400)
        
        cust_id = data.get('customer_id') or get_next_sequence_value('customer_id', start_value=101)
        
        doc = {
            'customer_id': int(cust_id),
            'full_name': data['full_name'],
            'email': data['email'],
            'phone': data['phone'],
            'city': data['city'],
            'password': data['password']
        }
        customers_col.insert_one(doc)
        return JsonResponse({'message': 'Customer registered successfully', 'customer': serialize_mongo_doc(doc)}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def get_customers(request):
    """
    Endpoint: GET /customers/
    """
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        docs = list(customers_col.find({}))
        return JsonResponse(serialize_mongo_docs(docs), safe=False, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_customer(request, id):
    """
    Endpoint: PUT /customers/update/<id>/
    """
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        customer = customers_col.find_one({'customer_id': int(id)})
        if not customer:
            return JsonResponse({'error': 'Customer not found'}, status=404)
        
        update_fields = {}
        for field in ['full_name', 'email', 'phone', 'city', 'password']:
            if field in data:
                update_fields[field] = data[field]
        
        if update_fields:
            customers_col.update_one({'customer_id': int(id)}, {'$set': update_fields})
            
        updated = customers_col.find_one({'customer_id': int(id)})
        return JsonResponse({'message': 'Customer updated successfully', 'customer': serialize_mongo_doc(updated)}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_customer(request, id):
    """
    Endpoint: DELETE /customers/delete/<id>/
    """
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        customer = customers_col.find_one({'customer_id': int(id)})
        if not customer:
            return JsonResponse({'error': 'Customer not found'}, status=404)
        customers_col.delete_one({'customer_id': int(id)})
        return JsonResponse({'message': 'Customer deleted successfully'}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ================= PROPERTY MANAGEMENT =================

@csrf_exempt
def add_property(request):
    """
    Endpoint: POST /properties/add/
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        required = ['property_title', 'property_type', 'location', 'price', 'bedrooms', 'bathrooms', 'area_sqft', 'status', 'image_url']
        for field in required:
            if field not in data:
                return JsonResponse({'error': f'Missing required field: {field}'}, status=400)
        
        prop_id = data.get('property_id') or get_next_sequence_value('property_id', start_value=201)
        
        doc = {
            'property_id': int(prop_id),
            'property_title': data['property_title'],
            'property_type': data['property_type'],
            'location': data['location'],
            'price': float(data['price']),
            'bedrooms': int(data['bedrooms']),
            'bathrooms': int(data['bathrooms']),
            'area_sqft': float(data['area_sqft']),
            'status': data['status'],
            'image_url': data['image_url']
        }
        properties_col.insert_one(doc)
        return JsonResponse({'message': 'Property added successfully', 'property': serialize_mongo_doc(doc)}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def get_properties(request):
    """
    Endpoint: GET /properties/
    """
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        docs = list(properties_col.find({}))
        return JsonResponse(serialize_mongo_docs(docs), safe=False, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_property(request, id):
    """
    Endpoint: PUT /properties/update/<id>/
    """
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        prop = properties_col.find_one({'property_id': int(id)})
        if not prop:
            return JsonResponse({'error': 'Property not found'}, status=404)
        
        update_fields = {}
        for field in ['property_title', 'property_type', 'location', 'price', 'bedrooms', 'bathrooms', 'area_sqft', 'status', 'image_url']:
            if field in data:
                if field in ['price', 'area_sqft']:
                    update_fields[field] = float(data[field])
                elif field in ['bedrooms', 'bathrooms']:
                    update_fields[field] = int(data[field])
                else:
                    update_fields[field] = data[field]
                    
        if update_fields:
            properties_col.update_one({'property_id': int(id)}, {'$set': update_fields})
            
        updated = properties_col.find_one({'property_id': int(id)})
        return JsonResponse({'message': 'Property updated successfully', 'property': serialize_mongo_doc(updated)}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_property(request, id):
    """
    Endpoint: DELETE /properties/delete/<id>/
    """
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        prop = properties_col.find_one({'property_id': int(id)})
        if not prop:
            return JsonResponse({'error': 'Property not found'}, status=404)
        properties_col.delete_one({'property_id': int(id)})
        return JsonResponse({'message': 'Property deleted successfully'}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ================= AGENT MANAGEMENT =================

@csrf_exempt
def add_agent(request):
    """
    Endpoint: POST /agents/add/
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        required = ['agent_name', 'phone', 'email', 'experience', 'specialization']
        for field in required:
            if field not in data:
                return JsonResponse({'error': f'Missing required field: {field}'}, status=400)
        
        agt_id = data.get('agent_id') or get_next_sequence_value('agent_id', start_value=301)
        
        doc = {
            'agent_id': int(agt_id),
            'agent_name': data['agent_name'],
            'phone': data['phone'],
            'email': data['email'],
            'experience': int(data['experience']),
            'specialization': data['specialization']
        }
        agents_col.insert_one(doc)
        return JsonResponse({'message': 'Agent added successfully', 'agent': serialize_mongo_doc(doc)}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def get_agents(request):
    """
    Endpoint: GET /agents/
    """
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        docs = list(agents_col.find({}))
        return JsonResponse(serialize_mongo_docs(docs), safe=False, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_agent(request, id):
    """
    Endpoint: PUT /agents/update/<id>/
    """
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        agent = agents_col.find_one({'agent_id': int(id)})
        if not agent:
            return JsonResponse({'error': 'Agent not found'}, status=404)
        
        update_fields = {}
        for field in ['agent_name', 'phone', 'email', 'experience', 'specialization']:
            if field in data:
                if field == 'experience':
                    update_fields[field] = int(data[field])
                else:
                    update_fields[field] = data[field]
                    
        if update_fields:
            agents_col.update_one({'agent_id': int(id)}, {'$set': update_fields})
            
        updated = agents_col.find_one({'agent_id': int(id)})
        return JsonResponse({'message': 'Agent updated successfully', 'agent': serialize_mongo_doc(updated)}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_agent(request, id):
    """
    Endpoint: DELETE /agents/delete/<id>/
    """
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        agent = agents_col.find_one({'agent_id': int(id)})
        if not agent:
            return JsonResponse({'error': 'Agent not found'}, status=404)
        agents_col.delete_one({'agent_id': int(id)})
        return JsonResponse({'message': 'Agent deleted successfully'}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ================= VISIT BOOKING MANAGEMENT =================

@csrf_exempt
def add_booking(request):
    """
    Endpoint: POST /bookings/add/
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        required = ['customer_name', 'property_title', 'visit_date', 'visit_time', 'agent_name', 'booking_status']
        for field in required:
            if field not in data:
                return JsonResponse({'error': f'Missing required field: {field}'}, status=400)
        
        bk_id = data.get('booking_id') or get_next_sequence_value('booking_id', start_value=401)
        
        doc = {
            'booking_id': int(bk_id),
            'customer_name': data['customer_name'],
            'property_title': data['property_title'],
            'visit_date': data['visit_date'],
            'visit_time': data['visit_time'],
            'agent_name': data['agent_name'],
            'booking_status': data['booking_status']
        }
        bookings_col.insert_one(doc)
        return JsonResponse({'message': 'Booking created successfully', 'booking': serialize_mongo_doc(doc)}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def get_bookings(request):
    """
    Endpoint: GET /bookings/
    """
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        docs = list(bookings_col.find({}))
        return JsonResponse(serialize_mongo_docs(docs), safe=False, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_booking(request, id):
    """
    Endpoint: PUT /bookings/update/<id>/
    """
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        booking = bookings_col.find_one({'booking_id': int(id)})
        if not booking:
            return JsonResponse({'error': 'Booking not found'}, status=404)
        
        update_fields = {}
        for field in ['customer_name', 'property_title', 'visit_date', 'visit_time', 'agent_name', 'booking_status']:
            if field in data:
                update_fields[field] = data[field]
                
        if update_fields:
            bookings_col.update_one({'booking_id': int(id)}, {'$set': update_fields})
            
        updated = bookings_col.find_one({'booking_id': int(id)})
        return JsonResponse({'message': 'Booking updated successfully', 'booking': serialize_mongo_doc(updated)}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_booking(request, id):
    """
    Endpoint: DELETE /bookings/delete/<id>/
    """
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        booking = bookings_col.find_one({'booking_id': int(id)})
        if not booking:
            return JsonResponse({'error': 'Booking not found'}, status=404)
        bookings_col.delete_one({'booking_id': int(id)})
        return JsonResponse({'message': 'Booking deleted successfully'}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ================= INQUIRY MANAGEMENT =================

@csrf_exempt
def add_inquiry(request):
    """
    Endpoint: POST /inquiries/add/
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        required = ['customer_name', 'property_title', 'message', 'inquiry_date', 'response_status']
        for field in required:
            if field not in data:
                return JsonResponse({'error': f'Missing required field: {field}'}, status=400)
        
        inq_id = data.get('inquiry_id') or get_next_sequence_value('inquiry_id', start_value=501)
        
        doc = {
            'inquiry_id': int(inq_id),
            'customer_name': data['customer_name'],
            'property_title': data['property_title'],
            'message': data['message'],
            'inquiry_date': data['inquiry_date'],
            'response_status': data['response_status']
        }
        inquiries_col.insert_one(doc)
        return JsonResponse({'message': 'Inquiry submitted successfully', 'inquiry': serialize_mongo_doc(doc)}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def get_inquiries(request):
    """
    Endpoint: GET /inquiries/
    """
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        docs = list(inquiries_col.find({}))
        return JsonResponse(serialize_mongo_docs(docs), safe=False, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_inquiry(request, id):
    """
    Endpoint: PUT /inquiries/update/<id>/
    """
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body)
        inq = inquiries_col.find_one({'inquiry_id': int(id)})
        if not inq:
            return JsonResponse({'error': 'Inquiry not found'}, status=404)
        
        update_fields = {}
        for field in ['customer_name', 'property_title', 'message', 'inquiry_date', 'response_status']:
            if field in data:
                update_fields[field] = data[field]
                
        if update_fields:
            inquiries_col.update_one({'inquiry_id': int(id)}, {'$set': update_fields})
            
        updated = inquiries_col.find_one({'inquiry_id': int(id)})
        return JsonResponse({'message': 'Inquiry updated successfully', 'inquiry': serialize_mongo_doc(updated)}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_inquiry(request, id):
    """
    Endpoint: DELETE /inquiries/delete/<id>/
    """
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    try:
        inq = inquiries_col.find_one({'inquiry_id': int(id)})
        if not inq:
            return JsonResponse({'error': 'Inquiry not found'}, status=404)
        inquiries_col.delete_one({'inquiry_id': int(id)})
        return JsonResponse({'message': 'Inquiry deleted successfully'}, status=200)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

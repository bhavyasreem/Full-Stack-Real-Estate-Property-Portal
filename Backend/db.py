import os
from pymongo import MongoClient
from dotenv import load_dotenv

# Load env variables relative to this file
base_dir = os.path.dirname(os.path.abspath(__file__))
dotenv_path = os.path.join(base_dir, '.env')
load_dotenv(dotenv_path)

uri = os.getenv('MONGODB_URI', "......")

# Connect to MongoDB
client = MongoClient(uri)
db = client['real_estate_db']

# Collections
customers_col = db['customers']
properties_col = db['properties']
agents_col = db['agents']
bookings_col = db['bookings']
inquiries_col = db['inquiries']
counters_col = db['counters']

def get_next_sequence_value(sequence_name, start_value=1):
    """
    Returns an incremented numeric ID for sequence_name.
    If the sequence doesn't exist yet, it initiates it at start_value.
    """
    counter = counters_col.find_one({'_id': sequence_name})
    if not counter:
        counters_col.insert_one({'_id': sequence_name, 'sequence_value': start_value})
        return start_value
    
    result = counters_col.find_one_and_update(
        {'_id': sequence_name},
        {'$inc': {'sequence_value': 1}},
        return_document=True
    )
    return result['sequence_value']

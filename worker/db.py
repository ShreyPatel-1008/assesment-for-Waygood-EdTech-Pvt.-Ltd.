import os

from pymongo import MongoClient


def get_db():
    mongo_uri = os.environ.get("MONGODB_URI", "mongodb://localhost:27017/taskapp")
    client = MongoClient(mongo_uri)
    # Parse the database name from the URI if possible, fallback to 'taskapp'
    db_name = mongo_uri.split('/')[-1].split('?')[0] if '/' in mongo_uri else 'taskapp'
    return client[db_name]

def get_task_collection():
    db = get_db()
    return db["tasks"] # Assuming tasks are stored in a 'tasks' collection

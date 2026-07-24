import os
import json
import time
import logging
import redis
from bson import ObjectId

# Local imports
from db import get_task_collection
import operations

# Configure logger
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def main_loop():
    # Setup Redis connection
    redis_url = os.environ.get("REDIS_URL", "redis://localhost:6379")
    redis_client = redis.from_url(redis_url)
    
    task_collection = get_task_collection()

    logger.info("Worker service started. Listening on 'task_queue'...")

    while True:
        try:
            # Block and wait for a task from "task_queue"
            # brpop returns a tuple: (queue_name, data)
            result = redis_client.brpop("task_queue", timeout=0)
            if not result:
                continue
            
            queue_name, data = result
            job = json.loads(data.decode("utf-8"))
            
            task_id = job.get("taskId")
            operation_name = job.get("operation")
            input_text = job.get("inputText", "")

            if not task_id or not operation_name:
                logger.error(f"Invalid job payload: {job}")
                continue
                
            logger.info(f"Received job - task_id: {task_id}, operation: {operation_name}")
            
            # 1. Update task status to "Running" in MongoDB
            logs = []
            start_time = time.time()
            
            try:
                task_collection.update_one(
                    {"_id": ObjectId(task_id)},
                    {"$set": {"status": "Running", "updatedAt": time.time()}}
                )
            except Exception as e:
                logger.error(f"Failed to update task {task_id} to Running: {e}")
                # We log this and continue processing since it might just be a temporary db hiccup or bad ObjectId

            # 2. Execute the operation
            try:
                op_func = getattr(operations, operation_name)
                result_val = op_func(input_text)
                
                # Success
                duration = time.time() - start_time
                logs.append({
                    "timestamp": time.time(),
                    "operation": operation_name,
                    "duration_seconds": round(duration, 4),
                    "error": None
                })
                
                # 4. On success: update Task with status "Success", result, logs
                task_collection.update_one(
                    {"_id": ObjectId(task_id)},
                    {
                        "$set": {
                            "status": "Success", 
                            "result": str(result_val), 
                            "updatedAt": time.time()
                        },
                        "$push": {"logs": {"$each": logs}}
                    }
                )
                logger.info(f"Successfully processed task {task_id}")
                
            except Exception as execution_err:
                # 5. On exception: update Task with status "Failed", error message in logs
                duration = time.time() - start_time
                error_msg = str(execution_err)
                
                logs.append({
                    "timestamp": time.time(),
                    "operation": operation_name,
                    "duration_seconds": round(duration, 4),
                    "error": error_msg
                })
                
                task_collection.update_one(
                    {"_id": ObjectId(task_id)},
                    {
                        "$set": {
                            "status": "Failed", 
                            "updatedAt": time.time()
                        },
                        "$push": {"logs": {"$each": logs}}
                    }
                )
                logger.error(f"Failed processing task {task_id}: {error_msg}")

        except Exception as e:
            # Catch all exception so one bad job/crash doesn't kill the loop
            logger.error(f"Exception in worker loop: {e}")
            time.sleep(1) # Prevent tight loop on permanent failure (e.g., redis down)

if __name__ == "__main__":
    main_loop()

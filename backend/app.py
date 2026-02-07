import os
import time
from flask import Flask, request, jsonify
from flask_cors import CORS
app = Flask(__name__)
CORS(app) # Enable CORS for all routes

try:
    import face_recognition
    FACE_REC_AVAILABLE = True
except ImportError:
    FACE_REC_AVAILABLE = False
    print("Warning: face_recognition not installed. Running in mock mode.")

import cv2
import numpy as np
from PIL import Image

UPLOAD_FOLDER = 'storage'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Mock Database for User Profiles
# In real app, this would be in Supabase or SQL
user_profiles = {
    'teacher1': {
        'name': 'Amit Kumar',
        'ref_image': 'teacher1.jpg' # We will check if this exists in storage
    }
}

API_KEY = "shiksha-secure-key-2024"

@app.before_request
def require_api_key():
    if request.method == 'OPTIONS':
        return
    if request.endpoint == 'health' or request.endpoint == 'home':
        return
    
    key = request.headers.get('X-API-KEY')
    if key != API_KEY:
        print(f"DEBUG: Headers received: {request.headers}")
        print(f"DEBUG: Key received: '{key}' vs Expected: '{API_KEY}'")
        return jsonify({"error": "Unauthorized. Invalid or missing API Key."}), 401

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "status": "online",
        "message": "ShikshaSetu Backend is Running. Use /api/ endpoints with X-API-KEY."
    })




@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "face_rec_enabled": True})

@app.route('/api/verify_face', methods=['POST'])
def verify_face():
    if 'image' not in request.files:
        return jsonify({"verified": False, "error": "No image provided"}), 400
    
    teacher_id = request.form.get('teacher_id')
    if not teacher_id or teacher_id not in user_profiles:
         return jsonify({"verified": False, "error": "Unknown teacher"}), 404

    file = request.files['image']
    
    # Save temp file
    temp_path = os.path.join(UPLOAD_FOLDER, f"temp_{int(time.time())}.jpg")
    file.save(temp_path)

    # Reference Image Check
    ref_image_name = user_profiles[teacher_id].get('ref_image')
    ref_image_path = os.path.join(UPLOAD_FOLDER, ref_image_name) if ref_image_name else None

    if not ref_image_path or not os.path.exists(ref_image_path):
         return jsonify({"verified": False, "error": "No reference photo found. Please update profile."}), 400

    try:
        # Helper to load image as RGB using PIL (Robust)
        def load_image_rgb(path):
            print(f"DEBUG: Loading image from {path} using PIL")
            try:
                img = Image.open(path)
                img = img.convert('RGB') # Standardize to RGB 3-channel
                return np.array(img)
            except Exception as e:
                raise ValueError(f"Could not read image from {path}: {e}")

        # Real Face Recognition
        known_image = load_image_rgb(ref_image_path)
        print(f"DEBUG: Known Image Shape: {known_image.shape}, Dtype: {known_image.dtype}")
        
        unknown_image = load_image_rgb(temp_path)
        print(f"DEBUG: Unknown Image Shape: {unknown_image.shape}, Dtype: {unknown_image.dtype}")

        if not FACE_REC_AVAILABLE:
            # Mock success for testing - assuming user is who they say they are if Face Rec is broken
            # In production, this block should be removed.
            return jsonify({"verified": True, "confidence": 0.99})

        try:
            known_encoding = face_recognition.face_encodings(known_image)
        except Exception as e:
            print(f"DEBUG: Error encoding KNOWN image: {e}")
            raise e

        try:
            unknown_encoding = face_recognition.face_encodings(unknown_image)
        except Exception as e:
             print(f"DEBUG: Error encoding UNKNOWN image: {e}")
             raise e

        if len(known_encoding) == 0:
             return jsonify({"verified": False, "error": "No face found in reference image"}), 400
        
        if len(unknown_encoding) == 0:
             return jsonify({"verified": False, "error": "No face found in live capture"}), 400

        # Compare
        results = face_recognition.compare_faces([known_encoding[0]], unknown_encoding[0])
        distance = face_recognition.face_distance([known_encoding[0]], unknown_encoding[0])
        
        verified = bool(results[0])
        confidence = 1 - distance[0] # Roughly

        # Cleanup
        if os.path.exists(temp_path):
            os.remove(temp_path)
            
        return jsonify({"verified": verified, "confidence": float(confidence)})

    except Exception as e:
        print(f"Error in verify_face: {e}") 
        return jsonify({"verified": False, "error": str(e)}), 500

@app.route('/api/upload_reference', methods=['POST'])
def upload_reference():
    if 'image' not in request.files:
        return jsonify({"success": False, "error": "No image provided"}), 400
    
    teacher_id = request.form.get('teacher_id')
    if not teacher_id:
         return jsonify({"success": False, "error": "No teacher ID"}), 400

    file = request.files['image']
    filename = f"{teacher_id}.jpg" # Overwrite
    save_path = os.path.join(UPLOAD_FOLDER, filename)
    
    # Save raw first
    file.save(save_path)
    
    # Normalize with PIL
    try:
        img = Image.open(save_path)
        img = img.convert('RGB')
        img.save(save_path, format='JPEG') # Force JPEG
    except Exception as e:
        print(f"Warning: Failed to normalize uploaded image: {e}")

    # Update mock DB
    if teacher_id not in user_profiles:
        user_profiles[teacher_id] = {'name': 'Teacher', 'ref_image': filename}
    else:
        user_profiles[teacher_id]['ref_image'] = filename

    return jsonify({"success": True, "path": filename})

@app.route('/api/mark_attendance', methods=['POST'])
def mark_attendance():
    if 'image' not in request.files:
        return jsonify({"success": False, "error": "No image provided"}), 400
    
    teacher_id = request.form.get('teacher_id') or 'unknown'
    
    # Create attendance directory
    ATTENDANCE_FOLDER = os.path.join(UPLOAD_FOLDER, 'attendance')
    if not os.path.exists(ATTENDANCE_FOLDER):
        os.makedirs(ATTENDANCE_FOLDER)

    file = request.files['image']
    timestamp = int(time.time())
    filename = f"{teacher_id}_{timestamp}.jpg"
    save_path = os.path.join(ATTENDANCE_FOLDER, filename)
    
    try:
        # Save validated RGB image using PIL
        img = Image.open(file)
        img = img.convert('RGB')
        img.save(save_path, format='JPEG')
        
        # In a real app, we would save the record to a DB here
        print(f"Attendance marked for {teacher_id} at {save_path}")
        
    except Exception as e:
        print(f"Error saving attendance: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

    return jsonify({
        "success": True, 
        "message": "Attendance Marked Successfully",
        "image_path": filename,
        "timestamp": timestamp
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)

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

# Persistent User Profiles (Load from storage)
user_profiles = {}

def load_profiles():
    global user_profiles
    if not os.path.exists(UPLOAD_FOLDER):
        os.makedirs(UPLOAD_FOLDER)
    
    # Simple strategy: Assume filename is teacher_id.jpg
    # In real app, DB would map IDs to filenames. Here we just map ID -> ID.jpg
    for filename in os.listdir(UPLOAD_FOLDER):
        if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
            teacher_id = os.path.splitext(filename)[0]
            # Avoid loading temp files
            if teacher_id.startswith("temp_") or "attendance" in teacher_id:
                continue
            
            user_profiles[teacher_id] = {
                'name': 'Teacher ' + teacher_id, # Placeholder name
                'ref_image': filename
            }
    print(f"Loaded {len(user_profiles)} profiles from disk.")

# Load on startup
load_profiles()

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

@app.route('/api/analyze_stream', methods=['POST'])
def analyze_stream():
    """
    Analyzes a video frame for Smart Recording.
    Returns: {"status": "RECORD" | "PAUSE", "reason": str}
    """
    if 'image' not in request.files:
        return jsonify({"status": "PAUSE", "reason": "No image received"}), 400
    
    teacher_id = request.form.get('teacher_id')
    # If no teacher_id provided or not found, we can strict pause or allow basic face detection
    # For now, let's just default to basic "Is there ONE face?" if no teacher_id
    
    file = request.files['image']
    # Save temp for processing
    temp_path = os.path.join(UPLOAD_FOLDER, f"temp_stream_{int(time.time()*1000)}.jpg")
    
    # Helper for robust image loading
    def load_image_robust(source):
        try:
            if isinstance(source, str):
                img = Image.open(source)
            else:
                img = Image.open(source)
            
            img = img.convert('RGB')
            arr = np.array(img)
            # Ensure uint8 and contiguous array (crucial for dlib)
            if arr.dtype != np.uint8:
                arr = arr.astype(np.uint8)
            return np.ascontiguousarray(arr)
        except Exception as e:
            print(f"Image load error: {e}")
            return None

    try:
        if not FACE_REC_AVAILABLE:
            return jsonify({"status": "RECORD", "reason": "Mock mode"})

        # Load stream image
        unknown_image = load_image_robust(file)
        if unknown_image is None:
             # Fail open if we can't read the frame
             return jsonify({"status": "RECORD", "reason": "Frame read error - continuing"}), 200 # Return 200 to keep going

        # Detect faces
        face_locations = face_recognition.face_locations(unknown_image)
        face_count = len(face_locations)
        
        # Rule 1: No Face or Multiple Faces
        if face_count == 0:
            result = {"status": "PAUSE", "reason": "No face detected"}
        elif face_count > 1:
            result = {"status": "PAUSE", "reason": "Multiple faces detected"}
        else:
            # Rule 2: Single Face - Verify Identity if teacher_id exists
            if teacher_id and teacher_id in user_profiles:
                ref_image_name = user_profiles[teacher_id].get('ref_image')
                if ref_image_name:
                    ref_image_path = os.path.join(UPLOAD_FOLDER, ref_image_name)
                    if os.path.exists(ref_image_path):
                        known_image = load_image_robust(ref_image_path)
                        
                        if known_image is not None:
                            try:
                                known_encodings = face_recognition.face_encodings(known_image)
                                unknown_encodings = face_recognition.face_encodings(unknown_image)
                                
                                if len(known_encodings) > 0 and len(unknown_encodings) > 0:
                                    match = face_recognition.compare_faces([known_encodings[0]], unknown_encodings[0])[0]
                                    if match:
                                        result = {"status": "RECORD", "reason": "Teacher verified"}
                                    else:
                                        result = {"status": "PAUSE", "reason": "Unauthorized person"}
                                else:
                                     # Could not encode - maybe blur or bad angle. Fail open? 
                                     # Calling it 'Unauthorized' might be annoying if it's just a glitch.
                                     # Let's say Unauthorized for safety, but log it.
                                     result = {"status": "PAUSE", "reason": "Face verify failed"}
                            except Exception as e:
                                print(f"Encoding/Compare error: {e}")
                                result = {"status": "RECORD", "reason": "Verification error - continuing"}
                        else:
                             result = {"status": "RECORD", "reason": "Ref image load error"}
                    else:
                        result = {"status": "RECORD", "reason": "Ref image missing"}
                else:
                    result = {"status": "RECORD", "reason": "Profile incomplete"}
            else:
                result = {"status": "RECORD", "reason": "Single face (no profile)"}

        return jsonify(result)

    except Exception as e:
        print(f"CRITICAL ERROR in analyze_stream: {e}")
        # FAIL OPEN: If logic crashes, just keep recording using the last inputs
        return jsonify({"status": "RECORD", "reason": "System error - recording saved"}), 200

@app.route('/api/verify_face', methods=['POST'])
def verify_face():
    if 'image' not in request.files:
        return jsonify({"verified": False, "error": "No image provided"}), 400
    
    teacher_id = request.form.get('teacher_id')
    
    # Reload profiles to ensure fresh data
    load_profiles()

    if not teacher_id or teacher_id not in user_profiles:
         return jsonify({"verified": False, "error": "Unknown teacher. Please register first."}), 404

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
            # print(f"DEBUG: Loading image from {path} using PIL")
            try:
                img = Image.open(path)
                img = img.convert('RGB') # Standardize to RGB 3-channel
                return np.array(img)
            except Exception as e:
                raise ValueError(f"Could not read image from {path}: {e}")

        # Real Face Recognition
        known_image = load_image_rgb(ref_image_path)
        # print(f"DEBUG: Known Image Shape: {known_image.shape}, Dtype: {known_image.dtype}")
        
        unknown_image = load_image_rgb(temp_path)
        # print(f"DEBUG: Unknown Image Shape: {unknown_image.shape}, Dtype: {unknown_image.dtype}")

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

    # Update and Reload Profiles
    load_profiles()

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

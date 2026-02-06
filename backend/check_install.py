import sys
print(f"Python: {sys.version}")
try:
    import cv2
    print("OpenCV: Installed")
except ImportError as e:
    print(f"OpenCV: Failed ({e})")

try:
    import numpy
    print("Numpy: Installed")
except ImportError as e:
    print(f"Numpy: Failed ({e})")

try:
    import face_recognition
    print("Face Recognition: Installed")
except ImportError as e:
    print(f"Face Recognition: Failed ({e})")

try:
    import ultralytics
    print("YOLO (Ultralytics): Installed")
except ImportError as e:
    print(f"YOLO (Ultralytics): Failed ({e})")

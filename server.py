#!/usr/bin/env python3
"""
Interactive Content Editor Server
A simple Flask server to host the interactive content editor locally.
"""

from flask import Flask, send_from_directory, request, jsonify
import os
import json

app = Flask(__name__)

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, 'static')
UPLOAD_DIR = os.path.join(BASE_DIR, 'uploads')

# Create uploads directory if it doesn't exist
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.route('/')
def index():
    """Serve the main HTML file"""
    return send_from_directory(BASE_DIR, 'index.html')

@app.route('/static/<path:filename>')
def static_files(filename):
    """Serve static files (CSS, JS)"""
    return send_from_directory(STATIC_DIR, filename)

@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle file uploads"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file:
        filename = file.filename
        filepath = os.path.join(UPLOAD_DIR, filename)
        file.save(filepath)
        return jsonify({
            'success': True,
            'filename': filename,
            'url': f'/uploads/{filename}'
        })

@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    """Serve uploaded files"""
    return send_from_directory(UPLOAD_DIR, filename)

@app.route('/api/save', methods=['POST'])
def save_content():
    """Save editor content"""
    try:
        data = request.get_json()
        filepath = os.path.join(BASE_DIR, 'saved_content.json')
        with open(filepath, 'w') as f:
            json.dump(data, f, indent=2)
        return jsonify({'success': True, 'message': 'Content saved successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/load', methods=['GET'])
def load_content():
    """Load saved editor content"""
    try:
        filepath = os.path.join(BASE_DIR, 'saved_content.json')
        if os.path.exists(filepath):
            with open(filepath, 'r') as f:
                data = json.load(f)
            return jsonify({'success': True, 'data': data})
        else:
            return jsonify({'success': False, 'message': 'No saved content found'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("=" * 60)
    print("Interactive Content Editor Server")
    print("=" * 60)
    print(f"\nServer starting on http://localhost:5000")
    print(f"Static files directory: {STATIC_DIR}")
    print(f"Uploads directory: {UPLOAD_DIR}")
    print("\nPress Ctrl+C to stop the server")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)

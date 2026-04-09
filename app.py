import sqlite3
import os
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

# Initialize Flask, serving static files from the current folder
app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)
DB_NAME = 'funtern.db'

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

# Initialize the database on startup
init_db()

@app.route('/')
def index():
    """Serve the main HTML file."""
    return app.send_static_file('index.html')

@app.route('/login')
def login_page():
    """Serve the login/registration HTML file."""
    return app.send_static_file('login.html')

@app.route('/api/contact', methods=['POST'])
def handle_contact():
    """API endpoint to receive contact form submissions."""
    data = request.get_json(silent=True) or {}
    
    name = data.get('name')
    email = data.get('email')
    message = data.get('message', '')

    if not name or not email:
        return jsonify({"error": "Name and Email are required!"}), 400

    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)',
            (name, email, message)
        )
        conn.commit()
        conn.close()
        return jsonify({"success": True, "message": "Successfully submitted!"}), 201
    except Exception as e:
        return jsonify({"error": "Internal Server Error"}), 500

@app.route('/api/register', methods=['POST'])
def register():
    """API endpoint to handle user registration."""
    data = request.get_json(silent=True) or {}
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required!"}), 400

    hashed_password = generate_password_hash(password)

    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
            (name, email, hashed_password)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "An account with this email already exists."}), 409
    except Exception as e:
        conn.close()
        return jsonify({"error": "Internal Server Error"}), 500
    
    conn.close()
    return jsonify({"success": True, "message": "Registration successful!"}), 201

@app.route('/api/login', methods=['POST'])
def login():
    """API endpoint to handle user login."""
    data = request.get_json(silent=True) or {}
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email and password are required!"}), 400

    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, password_hash FROM users WHERE email = ?', (email,))
        user_record = cursor.fetchone()
        conn.close()

        if user_record:
            user_id, user_name, stored_hash = user_record
            if check_password_hash(stored_hash, password):
                return jsonify({"success": True, "message": f"Welcome back, {user_name}!", "user_name": user_name}), 200
        
        return jsonify({"error": "Invalid email or password."}), 401

    except Exception as e:
        return jsonify({"error": "Internal Server Error"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

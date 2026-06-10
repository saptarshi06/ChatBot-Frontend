from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
from pathlib import Path
import subprocess

app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent
DB_DIR = BASE_DIR / 'mock_db'
USERS_FILE = DB_DIR / 'users.json'
CHAT_HISTORY_FILE = DB_DIR / 'chatHistory.json'

# Ensure db directory and users file exist
os.makedirs(DB_DIR, exist_ok=True)
if not USERS_FILE.exists():
    USERS_FILE.write_text(json.dumps({"test@example.com": {"id": "1","username": "testuser","email": "test@example.com","password": "password123"}}, indent=2))
if not CHAT_HISTORY_FILE.exists():
    CHAT_HISTORY_FILE.write_text(json.dumps({}, indent=2))

def read_users():
    try:
        return json.loads(USERS_FILE.read_text())
    except Exception:
        return {}

def write_users(users):
    USERS_FILE.write_text(json.dumps(users, indent=2))

def read_chat_history():
    try:
        return json.loads(CHAT_HISTORY_FILE.read_text())
    except Exception:
        return {}

def write_chat_history(history):
    CHAT_HISTORY_FILE.write_text(json.dumps(history, indent=2))

@app.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.get_json() or {}
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    if not username or not email or not password:
        return jsonify({'message': 'Missing fields'}), 400

    users = read_users()
    if email in users:
        return jsonify({'message': 'Email already registered'}), 400

    user_id = str(int(max([u.get('id','0') for u in users.values()] + ['0'])) + 1)
    users[email] = {'id': user_id, 'username': username, 'email': email, 'password': password}
    write_users(users)
    return jsonify({'user': {'id': user_id, 'username': username, 'email': email}, 'token': 'mock-token'})

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'message': 'Missing fields'}), 400

    users = read_users()
    user = users.get(email)
    if user and user.get('password') == password:
        return jsonify({'user': {'id': user['id'], 'username': user['username'], 'email': user['email']}, 'token': 'mock-token'})
    return jsonify({'message': 'Invalid email or password'}), 401

@app.route('/api/auth/forgot', methods=['POST'])
def forgot():
    data = request.get_json() or {}
    email = data.get('email')
    if not email:
        return jsonify({'message': 'Missing email'}), 400
    users = read_users()
    if email in users:
        return jsonify({'message': 'Reset link sent'})
    return jsonify({'message': 'Email not found'}), 404

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json() or {}
    message = data.get('message') or ''
    email = data.get('email')
    conversation_id = data.get('conversationId')

    # If an LLM model is configured, call it. Otherwise return a clear message.
    MODEL = os.environ.get('LLM_MODEL')
    PROVIDER = os.environ.get('LLM_PROVIDER', 'ollama')
    reply = ''
    import time
    time.sleep(300)
    # if not MODEL:
    #     reply = 'No model found'
    # else:
    #     if PROVIDER == 'ollama':
    #         try:
    #             ...
    #             # Invoke local Ollama CLI: `ollama generate <model> <prompt>`
    #             # If Ollama CLI is not available, fall back to no model found.
    #             # cmd = ['ollama', 'generate', MODEL, message]
    #             # proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    #             # if proc.returncode == 0 and proc.stdout:
    #             #     reply = proc.stdout.strip()
    #             # else:
    #             #     reply = 'No model found'
    #         except FileNotFoundError:
    #             reply = 'No model found'
    #         except Exception:
    #             reply = 'No model found'
    #     else:
    #         # Provider not recognized — do not echo user message
    #         reply = 'No model found'

    # Persist to chat history if email provided
    if email:
        history = read_chat_history()
        user_convs = history.get(email, [])

        # Find or create conversation
        if conversation_id:
            conv = next((c for c in user_convs if c.get('id') == conversation_id), None)
        else:
            conv = None

        if conv is None:
            # create a new conversation; use first message as title
            new_id = str(int(max([int(c.get('id','0')) for c in user_convs] + [0])) + 1)
            title = (message[:60] + '...') if message else 'New conversation'
            conv = { 'id': new_id, 'title': title, 'messages': [], 'lastUpdated': None }
            user_convs.append(conv)

        # Append user message and assistant reply with timestamps
        import time
        ts = int(time.time() * 1000)
        conv['messages'].append({'role': 'user', 'content': message, 'timestamp': ts})
        conv['messages'].append({'role': 'assistant', 'content': reply, 'timestamp': ts + 1})
        conv['lastUpdated'] = ts

        # Save updated history
        history[email] = user_convs
        write_chat_history(history)

    return jsonify({'reply': reply, 'conversationId': conv.get('id') if email else None})


@app.route('/api/chat/history', methods=['GET'])
def get_chat_history():
    email = request.args.get('email')
    if not email:
        return jsonify({'conversations': []})
    history = read_chat_history()
    convs = history.get(email, [])
    # sort by lastUpdated desc
    convs_sorted = sorted(convs, key=lambda c: c.get('lastUpdated') or 0, reverse=True)
    return jsonify({'conversations': convs_sorted})


@app.route('/api/chat/history', methods=['POST'])
def save_chat_history():
    data = request.get_json() or {}
    email = data.get('email')
    conversation_id = data.get('conversationId')
    messages = data.get('messages', [])
    if not email:
        return jsonify({'message': 'Missing email'}), 400
    history = read_chat_history()
    user_convs = history.get(email, [])

    # If conversation exists, update it. Otherwise create new one.
    if conversation_id:
        conv = next((c for c in user_convs if c.get('id') == conversation_id), None)
        if conv:
            conv['messages'] = messages
            import time
            conv['lastUpdated'] = int(time.time() * 1000)
        else:
            title = (messages[0].get('content','')[:60] + '...') if messages and isinstance(messages[0], dict) and messages[0].get('content') else 'New conversation'
            conv = {'id': conversation_id, 'messages': messages, 'lastUpdated': int(time.time() * 1000), 'title': title}
            user_convs.append(conv)
    else:
        # create a new id
        new_id = str(int(max([int(c.get('id','0')) for c in user_convs] + [0])) + 1)
        title = (messages[0].get('content','')[:60] + '...') if messages and isinstance(messages[0], dict) and messages[0].get('content') else 'New conversation'
        conv = {'id': new_id, 'messages': messages, 'lastUpdated': int(time.time() * 1000), 'title': title}
        user_convs.append(conv)

    history[email] = user_convs
    write_chat_history(history)
    return jsonify({'conversation': conv})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

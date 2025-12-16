from flask import Blueprint, request, jsonify
from backend.data_store import users

auth_bp = Blueprint('auth', __name__, url_prefix='/api')

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if username in users and users[username]['password'] == password:
        return jsonify({
            'success': True,
            'role': users[username]['role'],
            'username': username,
            'groups': users[username].get('groups', [])
        })
    return jsonify({'success': False, 'message': 'Невірний логін або пароль'}), 401

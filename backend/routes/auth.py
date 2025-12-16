from flask import Blueprint, request, jsonify
from backend.models import User
from backend.database import db

auth_bp = Blueprint('auth', __name__, url_prefix='/api')

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    user = User.query.filter_by(username=username).first()
    
    if user and user.password == password:
        return jsonify({
            'success': True,
            'role': user.role,
            'username': user.username,
            'groups': user.groups
        })
    return jsonify({'success': False, 'message': 'Невірний логін або пароль'}), 401

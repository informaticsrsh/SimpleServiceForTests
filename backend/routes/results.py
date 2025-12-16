from flask import Blueprint, request, jsonify
from backend.data_store import results, users

results_bp = Blueprint('results', __name__, url_prefix='/api')

@results_bp.route('/results', methods=['GET'])
def get_results():
    username = request.args.get('username')
    role = request.args.get('role')
    
    if role == 'admin':
        return jsonify(results)
    else:
        user_results = [r for r in results if r['username'] == username]
        return jsonify(user_results)

@results_bp.route('/admin/users', methods=['GET'])
def get_users():
    user_list = []
    for username, data in users.items():
        if data['role'] == 'student':
            user_list.append({
                'username': username,
                'groups': data.get('groups', [])
            })
    return jsonify(user_list)

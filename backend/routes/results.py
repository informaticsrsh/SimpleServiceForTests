from flask import Blueprint, request, jsonify
from backend.models import Result, User
from backend.database import db

results_bp = Blueprint('results', __name__, url_prefix='/api')

@results_bp.route('/results', methods=['GET'])
def get_results():
    username = request.args.get('username')
    role = request.args.get('role')
    
    if role == 'admin':
        results = Result.query.order_by(Result.timestamp.desc()).all()
        return jsonify([r.to_dict() for r in results])
    else:
        results = Result.query.filter_by(username=username).order_by(Result.timestamp.desc()).all()
        return jsonify([r.to_dict() for r in results])

@results_bp.route('/admin/users', methods=['GET'])
def get_users():
    users = User.query.filter_by(role='student').all()
    user_list = []
    for user in users:
        user_list.append({
            'username': user.username,
            'groups': user.groups
        })
    return jsonify(user_list)

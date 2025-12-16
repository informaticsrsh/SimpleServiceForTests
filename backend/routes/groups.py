from flask import Blueprint, request, jsonify
from datetime import datetime
from backend.data_store import groups, users, get_next_id

groups_bp = Blueprint('groups', __name__, url_prefix='/api/admin')

@groups_bp.route('/groups', methods=['GET'])
def get_groups():
    return jsonify(groups)

@groups_bp.route('/groups', methods=['POST'])
def create_group():
    data = request.json
    
    new_group = {
        'id': get_next_id('group_id'),
        'name': data.get('name'),
        'students': [],
        'topics': [],
        'created_at': datetime.now().isoformat()
    }
    groups.append(new_group)
    
    return jsonify({'success': True, 'group': new_group})

@groups_bp.route('/groups/<int:group_id>', methods=['DELETE'])
def delete_group(group_id):
    # Видаляємо групу з користувачів
    for user in users.values():
        if group_id in user.get('groups', []):
            user['groups'].remove(group_id)
    
    groups[:] = [g for g in groups if g['id'] != group_id]
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/students', methods=['POST'])
def add_student_to_group(group_id):
    data = request.json
    username = data.get('username')
    
    if username not in users:
        return jsonify({'success': False, 'message': 'Студент не знайдений'}), 404
    
    group = next((g for g in groups if g['id'] == group_id), None)
    if not group:
        return jsonify({'success': False, 'message': 'Група не знайдена'}), 404
    
    if username not in group['students']:
        group['students'].append(username)
        if group_id not in users[username].get('groups', []):
            users[username].setdefault('groups', []).append(group_id)
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/students/<username>', methods=['DELETE'])
def remove_student_from_group(group_id, username):
    group = next((g for g in groups if g['id'] == group_id), None)
    if group and username in group['students']:
        group['students'].remove(username)
        if group_id in users.get(username, {}).get('groups', []):
            users[username]['groups'].remove(group_id)
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/topics', methods=['POST'])
def add_topic_to_group(group_id):
    data = request.json
    topic_id = data.get('topic_id')
    
    group = next((g for g in groups if g['id'] == group_id), None)
    if not group:
        return jsonify({'success': False, 'message': 'Група не знайдена'}), 404
    
    if topic_id not in group['topics']:
        group['topics'].append(topic_id)
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/topics/<int:topic_id>', methods=['DELETE'])
def remove_topic_from_group(group_id, topic_id):
    group = next((g for g in groups if g['id'] == group_id), None)
    if group and topic_id in group['topics']:
        group['topics'].remove(topic_id)
    
    return jsonify({'success': True})

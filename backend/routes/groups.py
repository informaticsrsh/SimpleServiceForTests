from flask import Blueprint, request, jsonify
from backend.models import Group, User
from backend.database import db

groups_bp = Blueprint('groups', __name__, url_prefix='/api/admin')

@groups_bp.route('/groups', methods=['GET'])
def get_groups():
    groups = Group.query.all()
    return jsonify([g.to_dict() for g in groups])

@groups_bp.route('/groups', methods=['POST'])
def create_group():
    data = request.json
    
    new_group = Group(name=data.get('name'))
    db.session.add(new_group)
    db.session.commit()
    
    return jsonify({'success': True, 'group': new_group.to_dict()})

@groups_bp.route('/groups/<int:group_id>', methods=['DELETE'])
def delete_group(group_id):
    group = Group.query.get(group_id)
    if not group:
        return jsonify({'success': False, 'message': 'Група не знайдена'}), 404
    
    # Видаляємо групу з користувачів
    for username in group.students:
        user = User.query.filter_by(username=username).first()
        if user:
            groups = user.groups
            if group_id in groups:
                groups.remove(group_id)
                user.groups = groups
    
    db.session.delete(group)
    db.session.commit()
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/students', methods=['POST'])
def add_student_to_group(group_id):
    data = request.json
    username = data.get('username')
    
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'success': False, 'message': 'Студент не знайдений'}), 404
    
    group = Group.query.get(group_id)
    if not group:
        return jsonify({'success': False, 'message': 'Група не знайдена'}), 404
    
    students = group.students
    if username not in students:
        students.append(username)
        group.students = students
        
        user_groups = user.groups
        if group_id not in user_groups:
            user_groups.append(group_id)
            user.groups = user_groups
        
        db.session.commit()
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/students/<username>', methods=['DELETE'])
def remove_student_from_group(group_id, username):
    group = Group.query.get(group_id)
    if group:
        students = group.students
        if username in students:
            students.remove(username)
            group.students = students
            
            user = User.query.filter_by(username=username).first()
            if user:
                user_groups = user.groups
                if group_id in user_groups:
                    user_groups.remove(group_id)
                    user.groups = user_groups
            
            db.session.commit()
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/topics', methods=['POST'])
def add_topic_to_group(group_id):
    data = request.json
    topic_id = data.get('topic_id')
    
    group = Group.query.get(group_id)
    if not group:
        return jsonify({'success': False, 'message': 'Група не знайдена'}), 404
    
    topics = group.topics
    if topic_id not in topics:
        topics.append(topic_id)
        group.topics = topics
        db.session.commit()
    
    return jsonify({'success': True})

@groups_bp.route('/groups/<int:group_id>/topics/<int:topic_id>', methods=['DELETE'])
def remove_topic_from_group(group_id, topic_id):
    group = Group.query.get(group_id)
    if group:
        topics = group.topics
        if topic_id in topics:
            topics.remove(topic_id)
            group.topics = topics
            db.session.commit()
    
    return jsonify({'success': True})

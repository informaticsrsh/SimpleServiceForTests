from flask import Blueprint, request, jsonify
from backend.models import Topic, Group
from backend.database import db

topics_bp = Blueprint('topics', __name__, url_prefix='/api/admin')

@topics_bp.route('/topics', methods=['GET'])
def get_admin_topics():
    topics = Topic.query.all()
    return jsonify([t.to_dict() for t in topics])

@topics_bp.route('/topics', methods=['POST'])
def create_topic():
    data = request.json
    
    new_topic = Topic(
        name=data.get('name'),
        description=data.get('description', '')
    )
    db.session.add(new_topic)
    db.session.commit()
    
    return jsonify({'success': True, 'topic': new_topic.to_dict()})

@topics_bp.route('/topics/<int:topic_id>', methods=['DELETE'])
def delete_topic(topic_id):
    topic = Topic.query.get(topic_id)
    if not topic:
        return jsonify({'success': False, 'message': 'Тема не знайдена'}), 404
    
    # Видаляємо тему з груп
    groups = Group.query.all()
    for group in groups:
        topics = group.topics
        if topic_id in topics:
            topics.remove(topic_id)
            group.topics = topics
    
    db.session.delete(topic)
    db.session.commit()
    
    return jsonify({'success': True})

@topics_bp.route('/topics/<int:topic_id>/tests', methods=['POST'])
def add_test_to_topic(topic_id):
    data = request.json
    test_id = data.get('test_id')
    
    topic = Topic.query.get(topic_id)
    if not topic:
        return jsonify({'success': False, 'message': 'Тема не знайдена'}), 404
    
    tests = topic.tests
    if test_id not in tests:
        tests.append(test_id)
        topic.tests = tests
        db.session.commit()
    
    return jsonify({'success': True})

@topics_bp.route('/topics/<int:topic_id>/tests/<int:test_id>', methods=['DELETE'])
def remove_test_from_topic(topic_id, test_id):
    topic = Topic.query.get(topic_id)
    if topic:
        tests = topic.tests
        if test_id in tests:
            tests.remove(test_id)
            topic.tests = tests
            db.session.commit()
    
    return jsonify({'success': True})

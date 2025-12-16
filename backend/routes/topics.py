from flask import Blueprint, request, jsonify
from datetime import datetime
from backend.data_store import topics, groups, get_next_id

topics_bp = Blueprint('topics', __name__, url_prefix='/api/admin')

@topics_bp.route('/topics', methods=['GET'])
def get_admin_topics():
    return jsonify(topics)

@topics_bp.route('/topics', methods=['POST'])
def create_topic():
    data = request.json
    
    new_topic = {
        'id': get_next_id('topic_id'),
        'name': data.get('name'),
        'description': data.get('description', ''),
        'tests': [],
        'created_at': datetime.now().isoformat()
    }
    topics.append(new_topic)
    
    return jsonify({'success': True, 'topic': new_topic})

@topics_bp.route('/topics/<int:topic_id>', methods=['DELETE'])
def delete_topic(topic_id):
    topics[:] = [t for t in topics if t['id'] != topic_id]
    
    # Видаляємо тему з груп
    for group in groups:
        if topic_id in group['topics']:
            group['topics'].remove(topic_id)
    
    return jsonify({'success': True})

@topics_bp.route('/topics/<int:topic_id>/tests', methods=['POST'])
def add_test_to_topic(topic_id):
    data = request.json
    test_id = data.get('test_id')
    
    topic = next((t for t in topics if t['id'] == topic_id), None)
    if not topic:
        return jsonify({'success': False, 'message': 'Тема не знайдена'}), 404
    
    if test_id not in topic['tests']:
        topic['tests'].append(test_id)
    
    return jsonify({'success': True})

@topics_bp.route('/topics/<int:topic_id>/tests/<int:test_id>', methods=['DELETE'])
def remove_test_from_topic(topic_id, test_id):
    topic = next((t for t in topics if t['id'] == topic_id), None)
    if topic and test_id in topic['tests']:
        topic['tests'].remove(test_id)
    
    return jsonify({'success': True})

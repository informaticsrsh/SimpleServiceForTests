from flask import Blueprint, request, jsonify
from datetime import datetime
from backend.data_store import tests, topics, groups, users, results, get_next_id

tests_bp = Blueprint('tests', __name__, url_prefix='/api')

# === СТУДЕНТСЬКІ ЕНДПОІНТИ ===
@tests_bp.route('/topics', methods=['GET'])
def get_student_topics():
    username = request.args.get('username')
    
    if username not in users:
        return jsonify([])
    
    user_groups = users[username].get('groups', [])
    available_topic_ids = set()
    
    for group in groups:
        if group['id'] in user_groups:
            available_topic_ids.update(group['topics'])
    
    available_topics = []
    for topic in topics:
        if topic['id'] in available_topic_ids:
            topic_data = {
                'id': topic['id'],
                'name': topic['name'],
                'description': topic['description'],
                'tests': []
            }
            
            # Додаємо тести до теми (без правильних відповідей)
            for test_id in topic['tests']:
                test = next((t for t in tests if t['id'] == test_id), None)
                if test:
                    test_copy = {
                        'id': test['id'],
                        'title': test['title'],
                        'time_limit': test.get('time_limit', 0),
                        'track_tab_switches': test.get('track_tab_switches', False),
                        'questions': []
                    }
                    
                    for q in test['questions']:
                        question_copy = {
                            'id': q['id'],
                            'question': q['question'],
                            'options': q['options'].copy()
                        }
                        test_copy['questions'].append(question_copy)
                    
                    topic_data['tests'].append(test_copy)
            
            available_topics.append(topic_data)
    
    return jsonify(available_topics)

@tests_bp.route('/submit', methods=['POST'])
def submit_test():
    data = request.json
    username = data.get('username')
    test_id = data.get('test_id')
    answers = data.get('answers')
    
    test = next((t for t in tests if t['id'] == test_id), None)
    if not test:
        return jsonify({'success': False, 'message': 'Тест не знайдено'}), 404
    
    score = 0
    for i, answer in enumerate(answers):
        if i < len(test['questions']) and answer == test['questions'][i]['correct']:
            score += 1
    
    result = {
        'username': username,
        'test_id': test_id,
        'test_title': test['title'],
        'score': score,
        'total': len(test['questions']),
        'timestamp': datetime.now().isoformat(),
        'answers': answers,
        'tab_switches': data.get('tab_switches', 0)
    }
    results.append(result)
    
    return jsonify({
        'success': True,
        'score': score,
        'total': len(test['questions'])
    })

# === АДМІНІСТРАТИВНІ ЕНДПОІНТИ ===
@tests_bp.route('/admin/tests', methods=['GET'])
def get_admin_tests():
    return jsonify(tests)

@tests_bp.route('/admin/tests', methods=['POST'])
def create_test():
    data = request.json
    
    new_test = {
        'id': get_next_id('test_id'),
        'title': data.get('title'),
        'questions': data.get('questions'),
        'time_limit': data.get('time_limit', 0),
        'track_tab_switches': data.get('track_tab_switches', False),
        'created_at': datetime.now().isoformat()
    }
    tests.append(new_test)
    
    return jsonify({'success': True, 'test': new_test})

@tests_bp.route('/admin/tests/<int:test_id>', methods=['DELETE'])
def delete_test(test_id):
    tests[:] = [t for t in tests if t['id'] != test_id]
    
    # Видаляємо тест з тем
    for topic in topics:
        if test_id in topic['tests']:
            topic['tests'].remove(test_id)
    
    return jsonify({'success': True})

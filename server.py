from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Дані в пам'яті
users = {
    'admin': {'password': 'admin123', 'role': 'admin', 'groups': []},
    'student1': {'password': 'pass123', 'role': 'student', 'groups': []},
    'student2': {'password': 'pass123', 'role': 'student', 'groups': []}
}

tests = []
topics = []
groups = []
results = []

test_id_counter = 1
topic_id_counter = 1
group_id_counter = 1

@app.route('/api/login', methods=['POST'])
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

# === ГРУПИ ===
@app.route('/api/admin/groups', methods=['GET'])
def get_groups():
    return jsonify(groups)

@app.route('/api/admin/groups', methods=['POST'])
def create_group():
    global group_id_counter
    data = request.json
    
    new_group = {
        'id': group_id_counter,
        'name': data.get('name'),
        'students': [],
        'topics': [],
        'created_at': datetime.now().isoformat()
    }
    group_id_counter += 1
    groups.append(new_group)
    
    return jsonify({'success': True, 'group': new_group})

@app.route('/api/admin/groups/<int:group_id>', methods=['DELETE'])
def delete_group(group_id):
    global groups
    # Видаляємо групу з користувачів
    for user in users.values():
        if group_id in user.get('groups', []):
            user['groups'].remove(group_id)
    
    groups = [g for g in groups if g['id'] != group_id]
    return jsonify({'success': True})

@app.route('/api/admin/groups/<int:group_id>/students', methods=['POST'])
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

@app.route('/api/admin/groups/<int:group_id>/students/<username>', methods=['DELETE'])
def remove_student_from_group(group_id, username):
    group = next((g for g in groups if g['id'] == group_id), None)
    if group and username in group['students']:
        group['students'].remove(username)
        if group_id in users.get(username, {}).get('groups', []):
            users[username]['groups'].remove(group_id)
    
    return jsonify({'success': True})

@app.route('/api/admin/groups/<int:group_id>/topics', methods=['POST'])
def add_topic_to_group(group_id):
    data = request.json
    topic_id = data.get('topic_id')
    
    group = next((g for g in groups if g['id'] == group_id), None)
    if not group:
        return jsonify({'success': False, 'message': 'Група не знайдена'}), 404
    
    if topic_id not in group['topics']:
        group['topics'].append(topic_id)
    
    return jsonify({'success': True})

@app.route('/api/admin/groups/<int:group_id>/topics/<int:topic_id>', methods=['DELETE'])
def remove_topic_from_group(group_id, topic_id):
    group = next((g for g in groups if g['id'] == group_id), None)
    if group and topic_id in group['topics']:
        group['topics'].remove(topic_id)
    
    return jsonify({'success': True})

# === ТЕМИ ===
@app.route('/api/admin/topics', methods=['GET'])
def get_admin_topics():
    return jsonify(topics)

@app.route('/api/admin/topics', methods=['POST'])
def create_topic():
    global topic_id_counter
    data = request.json
    
    new_topic = {
        'id': topic_id_counter,
        'name': data.get('name'),
        'description': data.get('description', ''),
        'tests': [],
        'created_at': datetime.now().isoformat()
    }
    topic_id_counter += 1
    topics.append(new_topic)
    
    return jsonify({'success': True, 'topic': new_topic})

@app.route('/api/admin/topics/<int:topic_id>', methods=['DELETE'])
def delete_topic(topic_id):
    global topics
    topics = [t for t in topics if t['id'] != topic_id]
    
    # Видаляємо тему з груп
    for group in groups:
        if topic_id in group['topics']:
            group['topics'].remove(topic_id)
    
    return jsonify({'success': True})

@app.route('/api/admin/topics/<int:topic_id>/tests', methods=['POST'])
def add_test_to_topic(topic_id):
    data = request.json
    test_id = data.get('test_id')
    
    topic = next((t for t in topics if t['id'] == topic_id), None)
    if not topic:
        return jsonify({'success': False, 'message': 'Тема не знайдена'}), 404
    
    if test_id not in topic['tests']:
        topic['tests'].append(test_id)
    
    return jsonify({'success': True})

@app.route('/api/admin/topics/<int:topic_id>/tests/<int:test_id>', methods=['DELETE'])
def remove_test_from_topic(topic_id, test_id):
    topic = next((t for t in topics if t['id'] == topic_id), None)
    if topic and test_id in topic['tests']:
        topic['tests'].remove(test_id)
    
    return jsonify({'success': True})

# === ТЕСТИ ===
@app.route('/api/topics', methods=['GET'])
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
            
            # Додаємо тести до теми
            for test_id in topic['tests']:
                test = next((t for t in tests if t['id'] == test_id), None)
                if test:
                    # Створюємо копію тесту без правильних відповідей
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

@app.route('/api/admin/tests', methods=['GET'])
def get_admin_tests():
    return jsonify(tests)

@app.route('/api/admin/tests', methods=['POST'])
def create_test():
    global test_id_counter
    data = request.json
    
    new_test = {
        'id': test_id_counter,
        'title': data.get('title'),
        'questions': data.get('questions'),
        'time_limit': data.get('time_limit', 0),  # в хвилинах, 0 = без ліміту
        'track_tab_switches': data.get('track_tab_switches', False),
        'created_at': datetime.now().isoformat()
    }
    test_id_counter += 1
    tests.append(new_test)
    
    return jsonify({'success': True, 'test': new_test})

@app.route('/api/admin/tests/<int:test_id>', methods=['DELETE'])
def delete_test(test_id):
    global tests
    tests = [t for t in tests if t['id'] != test_id]
    
    # Видаляємо тест з тем
    for topic in topics:
        if test_id in topic['tests']:
            topic['tests'].remove(test_id)
    
    return jsonify({'success': True})

@app.route('/api/submit', methods=['POST'])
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

@app.route('/api/results', methods=['GET'])
def get_results():
    username = request.args.get('username')
    role = request.args.get('role')
    
    if role == 'admin':
        return jsonify(results)
    else:
        user_results = [r for r in results if r['username'] == username]
        return jsonify(user_results)

@app.route('/api/admin/users', methods=['GET'])
def get_users():
    user_list = []
    for username, data in users.items():
        if data['role'] == 'student':
            user_list.append({
                'username': username,
                'groups': data.get('groups', [])
            })
    return jsonify(user_list)

@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('.', filename)

if __name__ == '__main__':
    app.run(debug=True, port=5000)

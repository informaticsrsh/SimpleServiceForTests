from flask import Blueprint, request, jsonify
from backend.models import Test, Topic, Group, User, Result
from backend.database import db

tests_bp = Blueprint('tests', __name__, url_prefix='/api')

# === СТУДЕНТСЬКІ ЕНДПОІНТИ ===
@tests_bp.route('/topics', methods=['GET'])
def get_student_topics():
    username = request.args.get('username')
    
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify([])
    
    user_groups = user.groups
    available_topic_ids = set()
    
    # Збираємо всі topic_id з груп користувача
    for group_id in user_groups:
        group = Group.query.get(group_id)
        if group:
            available_topic_ids.update(group.topics)
    
    # Формуємо відповідь з темами та тестами
    available_topics = []
    for topic_id in available_topic_ids:
        topic = Topic.query.get(topic_id)
        if topic:
            topic_data = {
                'id': topic.id,
                'name': topic.name,
                'description': topic.description,
                'tests': []
            }
            
            # Додаємо тести (без правильних відповідей)
            for test_id in topic.tests:
                test = Test.query.get(test_id)
                if test:
                    topic_data['tests'].append(test.to_dict(include_answers=False))
            
            available_topics.append(topic_data)
    
    return jsonify(available_topics)

@tests_bp.route('/submit', methods=['POST'])
def submit_test():
    data = request.json
    username = data.get('username')
    test_id = data.get('test_id')
    answers = data.get('answers')
    
    test = Test.query.get(test_id)
    if not test:
        return jsonify({'success': False, 'message': 'Тест не знайдено'}), 404
    
    # Підрахунок балів
    score = 0
    questions = test.questions
    for i, answer in enumerate(answers):
        if i < len(questions) and answer == questions[i]['correct']:
            score += 1
    
    # Зберігаємо результат
    result = Result(
        username=username,
        test_id=test_id,
        test_title=test.title,
        score=score,
        total=len(questions),
        answers=answers,
        tab_switches=data.get('tab_switches', 0)
    )
    db.session.add(result)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'score': score,
        'total': len(questions)
    })

# === АДМІНІСТРАТИВНІ ЕНДПОІНТИ ===
@tests_bp.route('/admin/tests', methods=['GET'])
def get_admin_tests():
    tests = Test.query.all()
    return jsonify([t.to_dict(include_answers=True) for t in tests])

@tests_bp.route('/admin/tests', methods=['POST'])
def create_test():
    data = request.json
    
    new_test = Test(
        title=data.get('title'),
        questions=data.get('questions'),
        time_limit=data.get('time_limit', 0),
        track_tab_switches=data.get('track_tab_switches', False)
    )
    db.session.add(new_test)
    db.session.commit()
    
    return jsonify({'success': True, 'test': new_test.to_dict()})

@tests_bp.route('/admin/tests/<int:test_id>', methods=['DELETE'])
def delete_test(test_id):
    test = Test.query.get(test_id)
    if not test:
        return jsonify({'success': False, 'message': 'Тест не знайдено'}), 404
    
    # Видаляємо тест з тем
    topics = Topic.query.all()
    for topic in topics:
        tests = topic.tests
        if test_id in tests:
            tests.remove(test_id)
            topic.tests = tests
    
    db.session.delete(test)
    db.session.commit()
    
    return jsonify({'success': True})

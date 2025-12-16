"""Тимчасове сховище даних (замість БД)"""

users = {
    'admin': {'password': 'admin123', 'role': 'admin', 'groups': []},
    'student1': {'password': 'pass123', 'role': 'student', 'groups': []},
    'student2': {'password': 'pass123', 'role': 'student', 'groups': []}
}

tests = []
topics = []
groups = []
results = []

# Лічильники ID
counters = {
    'test_id': 1,
    'topic_id': 1,
    'group_id': 1
}

def get_next_id(counter_name):
    """Отримати наступний ID"""
    counters[counter_name] += 1
    return counters[counter_name] - 1

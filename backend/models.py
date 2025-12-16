from backend.database import db
from datetime import datetime
import json

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # admin, student
    groups_json = db.Column(db.Text, default='[]')  # JSON список ID груп
    
    @property
    def groups(self):
        return json.loads(self.groups_json)
    
    @groups.setter
    def groups(self, value):
        self.groups_json = json.dumps(value)

class Group(db.Model):
    __tablename__ = 'groups'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    students_json = db.Column(db.Text, default='[]')  # JSON список usernames
    topics_json = db.Column(db.Text, default='[]')  # JSON список topic IDs
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    @property
    def students(self):
        return json.loads(self.students_json)
    
    @students.setter
    def students(self, value):
        self.students_json = json.dumps(value)
    
    @property
    def topics(self):
        return json.loads(self.topics_json)
    
    @topics.setter
    def topics(self, value):
        self.topics_json = json.dumps(value)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'students': self.students,
            'topics': self.topics,
            'created_at': self.created_at.isoformat()
        }

class Topic(db.Model):
    __tablename__ = 'topics'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default='')
    tests_json = db.Column(db.Text, default='[]')  # JSON список test IDs
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    @property
    def tests(self):
        return json.loads(self.tests_json)
    
    @tests.setter
    def tests(self, value):
        self.tests_json = json.dumps(value)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'tests': self.tests,
            'created_at': self.created_at.isoformat()
        }

class Test(db.Model):
    __tablename__ = 'tests'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    questions_json = db.Column(db.Text, nullable=False)  # JSON список питань
    time_limit = db.Column(db.Integer, default=0)  # хвилини
    track_tab_switches = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    @property
    def questions(self):
        return json.loads(self.questions_json)
    
    @questions.setter
    def questions(self, value):
        self.questions_json = json.dumps(value)
    
    def to_dict(self, include_answers=True):
        data = {
            'id': self.id,
            'title': self.title,
            'questions': self.questions if include_answers else self._questions_without_answers(),
            'time_limit': self.time_limit,
            'track_tab_switches': self.track_tab_switches,
            'created_at': self.created_at.isoformat()
        }
        return data
    
    def _questions_without_answers(self):
        """Повертає питання без правильних відповідей для студентів"""
        questions = []
        for q in self.questions:
            questions.append({
                'id': q['id'],
                'question': q['question'],
                'options': q['options']
            })
        return questions

class Result(db.Model):
    __tablename__ = 'results'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), nullable=False)
    test_id = db.Column(db.Integer, nullable=False)
    test_title = db.Column(db.String(200), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    answers_json = db.Column(db.Text, nullable=False)
    tab_switches = db.Column(db.Integer, default=0)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    @property
    def answers(self):
        return json.loads(self.answers_json)
    
    @answers.setter
    def answers(self, value):
        self.answers_json = json.dumps(value)
    
    def to_dict(self):
        return {
            'username': self.username,
            'test_id': self.test_id,
            'test_title': self.test_title,
            'score': self.score,
            'total': self.total,
            'answers': self.answers,
            'tab_switches': self.tab_switches,
            'timestamp': self.timestamp.isoformat()
        }

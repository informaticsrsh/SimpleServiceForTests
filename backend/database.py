from flask_sqlalchemy import SQLAlchemy
import os

db = SQLAlchemy()

def init_db(app):
    """Ініціалізація бази даних"""
    # SQLite база у файлі tests.db
    basedir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "tests.db")}'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    db.init_app(app)
    
    with app.app_context():
        db.create_all()
        create_default_data()

def create_default_data():
    """Створити дефолтні дані якщо БД порожня"""
    from backend.models import User
    
    # Перевіряємо чи є користувачі
    if User.query.count() == 0:
        admin = User(username='admin', password='admin123', role='admin')
        student1 = User(username='student1', password='pass123', role='student')
        student2 = User(username='student2', password='pass123', role='student')
        
        db.session.add(admin)
        db.session.add(student1)
        db.session.add(student2)
        db.session.commit()
        print("Створено дефолтних користувачів")

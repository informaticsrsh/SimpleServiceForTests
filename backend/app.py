from flask import Flask, send_from_directory
from flask_cors import CORS
from backend.config import Config
from backend.database import init_db
from backend.routes.auth import auth_bp
from backend.routes.groups import groups_bp
from backend.routes.topics import topics_bp
from backend.routes.tests import tests_bp
from backend.routes.results import results_bp
import os

def create_app():
    # Отримуємо кореневу директорію проекту
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    app = Flask(__name__)
    app.config.from_object(Config)
    
    CORS(app)
    
    # Ініціалізуємо базу даних
    init_db(app)
    
    # Реєструємо blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(groups_bp)
    app.register_blueprint(topics_bp)
    app.register_blueprint(tests_bp)
    app.register_blueprint(results_bp)
    
    # Головна сторінка
    @app.route('/')
    def serve_index():
        return send_from_directory(root_dir, 'index.html')
    
    # JavaScript файл
    @app.route('/app_new.js')
    def serve_js():
        return send_from_directory(root_dir, 'app_new.js', mimetype='application/javascript')
    
    return app

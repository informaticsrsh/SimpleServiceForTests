class Config:
    DEBUG = True
    PORT = 5000
    HOST = '0.0.0.0'
    
    # База даних
    SQLALCHEMY_DATABASE_URI = 'sqlite:///tests.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False

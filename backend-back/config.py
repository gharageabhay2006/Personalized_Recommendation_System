import os


class Config:
    # Core
    DEBUG = os.getenv('FLASK_DEBUG', '1') == '1'
    SECRET_KEY = os.getenv('SECRET_KEY', 'change-me')

    # MongoDB
    MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/cafe')

    # Authentication - Simple session-based
    SESSION_TYPE = 'filesystem'

    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', '*')

    # Razorpay
    RAZORPAY_KEY_ID = os.getenv('RAZORPAY_KEY_ID', '')
    RAZORPAY_KEY_SECRET = os.getenv('RAZORPAY_KEY_SECRET', '')

    # Stripe (test mode by default)
    STRIPE_SECRET_KEY = os.getenv('STRIPE_SECRET_KEY', 'sk_test_placeholder')
    STRIPE_PUBLIC_KEY = os.getenv('STRIPE_PUBLIC_KEY', 'pk_test_placeholder')

    # TextMeBot WhatsApp notifications
    TEXTMEBOT_API_KEY = os.getenv('TEXTMEBOT_API_KEY', '')
    ADMIN_PHONE = os.getenv('ADMIN_PHONE', '+918767432720')
    
    # File uploads
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads', 'products')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size



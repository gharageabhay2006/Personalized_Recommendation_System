import os
from flask import Flask, send_from_directory
from dotenv import load_dotenv
from extensions import cors, init_db

# Load environment variables from .env file
load_dotenv()


def create_app() -> Flask:
    app = Flask(__name__)

    # Load configuration
    app.config.from_object('config.Config')
    
    # Configure file uploads
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Initialize extensions
    cors.init_app(app)
    init_db(app)

    # Register blueprints
    from routes.admin_auth import admin_auth_bp
    from routes.admin_products import admin_products_bp
    from routes.admin_orders import admin_orders_bp
    from routes.admin_payments import admin_payments_bp
    from routes.admin_messages import admin_messages_bp
    from routes.admin_users import admin_users_bp
    from routes.user_auth import user_auth_bp
    from routes.user_cart import user_cart_bp
    from routes.user_products import user_products_bp
    from routes.user_orders import user_orders_bp
    from routes.user_payments import user_payments_bp
    from routes.user_recommend import user_recommend_bp

    app.register_blueprint(admin_auth_bp, url_prefix='/api/admin/auth')
    app.register_blueprint(admin_products_bp, url_prefix='/api/admin/products')
    app.register_blueprint(admin_orders_bp, url_prefix='/api/admin/orders')
    app.register_blueprint(admin_payments_bp, url_prefix='/api/admin/payments')
    app.register_blueprint(admin_messages_bp, url_prefix='/api/admin/messages')
    app.register_blueprint(admin_users_bp, url_prefix='/api/admin/users')
    app.register_blueprint(user_auth_bp, url_prefix='/api/user/auth')
    app.register_blueprint(user_cart_bp, url_prefix='/api/user/cart')
    app.register_blueprint(user_products_bp, url_prefix='/api/user/products')
    app.register_blueprint(user_orders_bp, url_prefix='/api/user/order')
    app.register_blueprint(user_payments_bp, url_prefix='/api/user/payment')
    app.register_blueprint(user_recommend_bp, url_prefix='/api/user/recommend')

    @app.get('/health')
    def health_check():
        return {'status': 'ok'}, 200
    
    @app.get('/test-auth')
    def test_auth():
        return {'message': 'Auth working'}, 200
    
    # Serve uploaded files
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        """Serve uploaded files from uploads directory."""
        upload_base = os.path.dirname(app.config['UPLOAD_FOLDER'])
        return send_from_directory(upload_base, filename)

    return app


if __name__ == '__main__':
    application = create_app()
    application.run(host='0.0.0.0', port=5000, debug=True)



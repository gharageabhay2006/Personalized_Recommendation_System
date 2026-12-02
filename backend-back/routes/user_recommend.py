from flask import Blueprint, current_app, request

from services.recommend_service import (
    get_personalized_recommendations,
    get_popular_recommendations,
    track_interaction,
)


user_recommend_bp = Blueprint('user_recommend', __name__)


@user_recommend_bp.post('/track')
def track():
    """
    Track user interaction with a product.
    Supports: click, view, add_to_cart, purchase, etc.
    """
    payload = request.get_json(silent=True) or {}
    user_id = str(payload.get('user_id') or '')
    product_id = str(payload.get('product_id') or '')
    event = payload.get('event') or 'click'
    
    try:
        result = track_interaction(
            db=current_app.db,
            user_id=user_id,
            product_id=product_id,
            event=event,
        )
        return result, 201
    except Exception as e:
        # Don't block user if tracking fails
        return {'tracked': False, 'error': str(e)}, 500


@user_recommend_bp.get('/suggest')
def suggest():
    """
    Get personalized product recommendations for a user.
    Uses TF-IDF similarity and user behavior analysis.
    
    Query Parameters:
    - user_id: (optional) User ID for personalized recommendations
    - limit: (optional, default: 10) Maximum number of recommendations
    - type: (optional, default: 'personalized') 'personalized' or 'popular'
    """
    # Get query parameters
    user_id = request.args.get('user_id') or ''
    limit = request.args.get('limit', default=10, type=int)
    rec_type = request.args.get('type', default='personalized').lower()
    
    # Limit the limit (max 50 recommendations)
    limit = min(max(1, limit), 50)
    
    try:
        if rec_type == 'popular' or not user_id:
            # Return popular products (non-personalized)
            recommendations = get_popular_recommendations(
                db=current_app.db,
                limit=limit,
            )
        else:
            # Return personalized recommendations
            recommendations = get_personalized_recommendations(
                db=current_app.db,
                user_id=user_id,
                limit=limit,
            )
        
        return {
            'recommendations': recommendations,
            'count': len(recommendations),
            'type': rec_type if user_id else 'popular',
        }, 200
        
    except Exception as e:
        # Fallback to popular if personalized fails
        try:
            recommendations = get_popular_recommendations(
                db=current_app.db,
                limit=limit,
            )
            return {
                'recommendations': recommendations,
                'count': len(recommendations),
                'type': 'popular',
                'fallback': True,
            }, 200
        except Exception:
            return {
                'recommendations': [],
                'count': 0,
                'error': str(e),
            }, 500

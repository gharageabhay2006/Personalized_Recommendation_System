from datetime import datetime
from typing import Any, Dict, List, Optional

from bson import ObjectId


COLLECTION_NAME = 'recommend'


def get_collection(db):
    """Get the recommend collection from database."""
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    """Create indexes for the recommend collection."""
    col = get_collection(db)
    # Indexes for efficient querying
    col.create_index('user_id')
    col.create_index('product_id')
    col.create_index('created_at')
    col.create_index([('user_id', 1), ('product_id', 1)])
    col.create_index([('user_id', 1), ('event', 1)])
    col.create_index([('product_id', 1), ('event', 1)])


def serialize_recommend(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Serialize recommend document (convert ObjectId to string)."""
    if not doc:
        return {}
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    return d


def new_recommend_document(
    user_id: str,
    product_id: str,
    event: str = 'click',
) -> Dict[str, Any]:
    """
    Create a new recommend document.
    
    Args:
        user_id: User ID (can be empty string)
        product_id: Product ID (can be empty string)
        event: Event type (default: 'click')
        
    Returns:
        Document ready for insertion
    """
    return {
        'user_id': str(user_id) if user_id else '',
        'product_id': str(product_id) if product_id else '',
        'event': str(event) if event else 'click',
        'created_at': datetime.utcnow(),
    }


def get_user_interactions(
    db,
    user_id: str,
    event_types: Optional[List[str]] = None,
    limit: int = 100,
) -> List[Dict[str, Any]]:
    """
    Get user interactions from recommend collection.
    
    Args:
        db: Database connection
        user_id: User ID to filter by
        event_types: List of event types to filter (e.g., ['view', 'click', 'add_to_cart', 'purchase'])
        limit: Maximum number of interactions to return
        
    Returns:
        List of interaction documents
    """
    col = get_collection(db)
    query: Dict[str, Any] = {'user_id': str(user_id)}
    
    if event_types:
        query['event'] = {'$in': event_types}
    
    interactions = list(
        col.find(query)
        .sort('created_at', -1)
        .limit(limit)
    )
    
    return [serialize_recommend(doc) for doc in interactions]


def get_user_product_ids(
    db,
    user_id: str,
    event_types: Optional[List[str]] = None,
    limit: int = 100,
) -> List[str]:
    """
    Get list of unique product IDs that user has interacted with.
    
    Args:
        db: Database connection
        user_id: User ID to filter by
        event_types: List of event types to filter
        limit: Maximum number of unique products to return
        
    Returns:
        List of unique product IDs (as strings)
    """
    col = get_collection(db)
    query: Dict[str, Any] = {'user_id': str(user_id)}
    
    if event_types:
        query['event'] = {'$in': event_types}
    
    # Get distinct product IDs
    product_ids = col.distinct('product_id', query)
    
    # Filter out empty strings
    product_ids = [pid for pid in product_ids if pid]
    
    return product_ids[:limit]


def get_user_behavior_profile(
    db,
    user_id: str,
) -> Dict[str, Any]:
    """
    Get comprehensive user behavior profile.
    
    Args:
        db: Database connection
        user_id: User ID
        
    Returns:
        Dictionary containing:
        - viewed_products: List of product IDs viewed
        - clicked_products: List of product IDs clicked
        - cart_products: List of product IDs added to cart
        - purchased_products: List of product IDs purchased
        - total_interactions: Total number of interactions
    """
    col = get_collection(db)
    user_id_str = str(user_id)
    
    # Get all interactions
    all_interactions = list(col.find({'user_id': user_id_str}))
    
    viewed = set()
    clicked = set()
    cart = set()
    purchased = set()
    
    for interaction in all_interactions:
        product_id = interaction.get('product_id', '')
        if not product_id:
            continue
            
        event = interaction.get('event', '').lower()
        
        if event == 'view':
            viewed.add(product_id)
        elif event == 'click':
            clicked.add(product_id)
        elif event in ('add_to_cart', 'cart'):
            cart.add(product_id)
        elif event == 'purchase':
            purchased.add(product_id)
    
    return {
        'viewed_products': list(viewed),
        'clicked_products': list(clicked),
        'cart_products': list(cart),
        'purchased_products': list(purchased),
        'total_interactions': len(all_interactions),
    }


def get_popular_products(
    db,
    limit: int = 10,
    exclude_product_ids: Optional[List[str]] = None,
) -> List[Dict[str, Any]]:
    """
    Get popular products based on interaction counts (non-personalized).
    
    Args:
        db: Database connection
        limit: Maximum number of products to return
        exclude_product_ids: Product IDs to exclude from results
        
    Returns:
        List of dictionaries with '_id' (product_id) and 'count'
    """
    col = get_collection(db)
    
    # Build match stage
    match_stage: Dict[str, Any] = {'product_id': {'$ne': ''}}
    if exclude_product_ids:
        match_stage['product_id'] = {
            '$ne': '',
            '$nin': exclude_product_ids
        }
    
    pipeline = [
        {'$match': match_stage},
        {'$group': {'_id': '$product_id', 'count': {'$sum': 1}}},
        {'$sort': {'count': -1}},
        {'$limit': limit},
    ]
    
    popular = list(col.aggregate(pipeline))
    return popular

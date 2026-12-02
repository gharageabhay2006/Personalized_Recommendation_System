from typing import Any, Dict, List, Optional, Tuple

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from bson import ObjectId

from models.recommend_model import (
    ensure_indexes,
    get_collection,
    get_user_behavior_profile,
    get_user_product_ids,
    new_recommend_document,
    serialize_recommend,
)
from models.product_model import get_collection as get_product_collection, serialize_product
from models.order_model import get_collection as get_order_collection


def track_interaction(db, user_id: str, product_id: str, event: str = 'click') -> Dict[str, Any]:
    """
    Track a user interaction with a product.
    
    Args:
        db: Database connection
        user_id: User ID (can be empty string for anonymous)
        product_id: Product ID (can be empty string for non-product events)
        event: Event type (default: 'click')
        
    Returns:
        Dictionary with 'tracked': True
    """
    # Ensure indexes are created
    ensure_indexes(db)
    col = get_collection(db)
    
    doc = new_recommend_document(
        user_id=user_id,
        product_id=product_id,
        event=event,
    )
    
    col.insert_one(doc)
    return {'tracked': True}


def _prepare_product_text(product: Dict[str, Any]) -> str:
    """
    Prepare text content from product for TF-IDF.
    Combines name, description, and tags.
    
    Args:
        product: Product document
        
    Returns:
        Combined text string
    """
    parts = []
    
    # Add product name
    name = product.get('name', '')
    if name:
        parts.append(str(name))
    
    # Add description
    description = product.get('description', '')
    if description:
        parts.append(str(description))
    
    # Add tags
    tags = product.get('tags', [])
    if isinstance(tags, list):
        parts.extend([str(tag) for tag in tags if tag])
    
    # Add category
    category = product.get('category', '')
    if category:
        parts.append(str(category))
    
    return ' '.join(parts).lower()


def _get_active_products(db) -> List[Dict[str, Any]]:
    """
    Get all active products from database.
    
    Args:
        db: Database connection
        
    Returns:
        List of active product documents
    """
    products_col = get_product_collection(db)
    products = list(
        products_col.find({'status': 'active'})
    )
    return [serialize_product(p) for p in products]


def _calculate_tfidf_similarity(
    user_products: List[Dict[str, Any]],
    candidate_products: List[Dict[str, Any]],
) -> List[Tuple[str, float]]:
    """
    Calculate TF-IDF similarity between user's products and candidate products.
    
    Args:
        user_products: List of products user has interacted with
        candidate_products: List of products to recommend
        
    Returns:
        List of tuples (product_id, similarity_score) sorted by score descending
    """
    if not user_products or not candidate_products:
        return []
    
    # Get user product IDs to exclude from recommendations
    user_product_ids = {str(p.get('_id')) for p in user_products}
    
    # Filter candidate products (exclude already interacted)
    candidate_filtered = [
        p for p in candidate_products
        if str(p.get('_id')) not in user_product_ids
    ]
    
    if not candidate_filtered:
        return []
    
    # Prepare text for TF-IDF
    user_texts = [_prepare_product_text(p) for p in user_products]
    candidate_texts = [_prepare_product_text(p) for p in candidate_filtered]
    
    # Combine all texts for vectorization
    all_texts = user_texts + candidate_texts
    
    # Create TF-IDF vectorizer
    vectorizer = TfidfVectorizer(
        max_features=1000,
        stop_words='english',
        ngram_range=(1, 2),  # Unigrams and bigrams
        min_df=1,
    )
    
    try:
        # Fit and transform
        tfidf_matrix = vectorizer.fit_transform(all_texts)
        
        # Split matrix: user products vs candidate products
        user_matrix = tfidf_matrix[:len(user_texts)]
        candidate_matrix = tfidf_matrix[len(user_texts):]
        
        # Calculate cosine similarity
        similarity_scores = cosine_similarity(user_matrix, candidate_matrix)
        
        # Get average similarity per candidate (average across all user products)
        avg_similarities = similarity_scores.mean(axis=0)
        
        # Create list of (product_id, similarity_score)
        results = []
        for idx, product in enumerate(candidate_filtered):
            product_id = str(product.get('_id'))
            similarity = float(avg_similarities[idx])
            results.append((product_id, similarity))
        
        # Sort by similarity descending
        results.sort(key=lambda x: x[1], reverse=True)
        
        return results
        
    except Exception:
        # Fallback: return empty if TF-IDF fails
        return []


def _calculate_behavior_score(
    candidate_products: List[Dict[str, Any]],
    user_behavior: Dict[str, Any],
    user_products: List[Dict[str, Any]],
    db,
) -> Dict[str, float]:
    """
    Calculate behavior-based scores for candidate products (70% weight).
    Based on user interaction patterns, category preferences, and event types.
    
    Args:
        candidate_products: List of candidate products to score
        user_behavior: User behavior profile
        user_products: List of products user has interacted with
        db: Database connection
        
    Returns:
        Dictionary mapping product_id to behavior score (0-1 range)
    """
    # Event type weights (normalized to 0-1 range for behavior scoring)
    EVENT_WEIGHTS = {
        'purchase': 1.0,      # Highest weight
        'add_to_cart': 0.75,   # High weight
        'click': 0.5,          # Medium weight
        'view': 0.25,          # Low weight
    }
    
    # Get user's product IDs by interaction type
    purchased_ids = set(user_behavior.get('purchased_products', []))
    cart_ids = set(user_behavior.get('cart_products', []))
    clicked_ids = set(user_behavior.get('clicked_products', []))
    viewed_ids = set(user_behavior.get('viewed_products', []))
    
    # Calculate category preferences from user's interacted products
    category_scores = {}
    category_interaction_counts = {}
    
    for product in user_products:
        category = product.get('category', '')
        if not category:
            continue
        
        # Get interaction type for this product
        product_id = str(product.get('_id', ''))
        interaction_weight = 0.0
        
        if product_id in purchased_ids:
            interaction_weight = EVENT_WEIGHTS['purchase']
        elif product_id in cart_ids:
            interaction_weight = EVENT_WEIGHTS['add_to_cart']
        elif product_id in clicked_ids:
            interaction_weight = EVENT_WEIGHTS['click']
        elif product_id in viewed_ids:
            interaction_weight = EVENT_WEIGHTS['view']
        
        # Accumulate category score
        if category not in category_scores:
            category_scores[category] = 0.0
            category_interaction_counts[category] = 0
        
        category_scores[category] += interaction_weight
        category_interaction_counts[category] += 1
    
    # Normalize category scores (average)
    for category in category_scores:
        if category_interaction_counts[category] > 0:
            category_scores[category] /= category_interaction_counts[category]
    
    # Get interaction counts per product from database for popularity boost
    col = get_collection(db)
    
    # Aggregate interaction counts per product (for popularity component)
    pipeline = [
        {'$match': {'product_id': {'$ne': ''}}},
        {'$group': {
            '_id': '$product_id',
            'total_interactions': {'$sum': 1},
            'purchase_count': {
                '$sum': {'$cond': [{'$eq': ['$event', 'purchase']}, 1, 0]}
            },
            'cart_count': {
                '$sum': {'$cond': [{'$in': ['$event', ['add_to_cart', 'cart']]}, 1, 0]}
            }
        }}
    ]
    
    product_popularity = {}
    try:
        popularity_results = list(col.aggregate(pipeline))
        for result in popularity_results:
            product_id = result['_id']
            # Normalize popularity (log scale to prevent domination)
            total = result.get('total_interactions', 0)
            purchase = result.get('purchase_count', 0)
            cart = result.get('cart_count', 0)
            # Popularity score: purchases weighted higher
            popularity_score = (purchase * 2.0 + cart * 1.5 + total * 0.5) / 100.0
            product_popularity[product_id] = min(1.0, popularity_score)  # Cap at 1.0
    except Exception:
        pass
    
    # Calculate behavior scores for each candidate product
    behavior_scores = {}
    
    # Get max category score for normalization
    max_category_score = max(category_scores.values()) if category_scores else 1.0
    
    for product in candidate_products:
        product_id = str(product.get('_id', ''))
        category = product.get('category', '')
        
        # Start with base score
        behavior_score = 0.0
        
        # 1. Category preference (60% of behavior score)
        # Normalize category score to 0-1 range
        if category in category_scores and max_category_score > 0:
            normalized_category_score = category_scores[category] / max_category_score
            behavior_score += normalized_category_score * 1.0
        elif category_scores:
            # Product in a category user hasn't interacted with - small boost from popular categories
            # Use average category preference as fallback
            avg_category_score = sum(category_scores.values()) / len(category_scores) if category_scores else 0.0
            if max_category_score > 0:
                behavior_score += (avg_category_score / max_category_score) * 0.2
        
        # 2. Popularity boost (Removed for strict personalization)
        # popularity = product_popularity.get(product_id, 0.0)
        # behavior_score += popularity * 0.0
        
        # Normalize to 0-1 range
        behavior_score = min(1.0, max(0.0, behavior_score))
        behavior_scores[product_id] = behavior_score
    
    return behavior_scores


def _combine_tfidf_and_behavior(
    tfidf_scores: List[Tuple[str, float]],
    behavior_scores: Dict[str, float],
) -> List[Tuple[str, float]]:
    """
    Combine TF-IDF scores (30%) and behavior scores (70%).
    
    Args:
        tfidf_scores: List of (product_id, tfidf_score) tuples
        behavior_scores: Dictionary mapping product_id to behavior_score
        
    Returns:
        List of (product_id, combined_score) tuples sorted by score descending
    """
    # Normalize TF-IDF scores to 0-1 range if needed
    if tfidf_scores:
        max_tfidf = max(score for _, score in tfidf_scores)
        if max_tfidf > 0:
            tfidf_normalized = {
                pid: (score / max_tfidf) 
                for pid, score in tfidf_scores
            }
        else:
            tfidf_normalized = {pid: 0.0 for pid, _ in tfidf_scores}
    else:
        tfidf_normalized = {}
    
    # Combine scores: 30% TF-IDF + 70% Behavior
    combined_scores = []
    all_product_ids = set(tfidf_normalized.keys()) | set(behavior_scores.keys())
    
    for product_id in all_product_ids:
        tfidf_score = tfidf_normalized.get(product_id, 0.0)
        behavior_score = behavior_scores.get(product_id, 0.0)
        
        # Final score: 40% TF-IDF + 60% Behavior (Category Preference)
        final_score = (tfidf_score * 0.4) + (behavior_score * 0.6)
        combined_scores.append((product_id, final_score))
    
    # Sort by combined score descending
    combined_scores.sort(key=lambda x: x[1], reverse=True)
    
    return combined_scores


def _extract_metadata_from_orders(db, user_id: str, user_orders: List[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Extract category and tag metadata from user's order history.
    This is used as a fallback when ordered products have been deleted.
    
    Args:
        db: Database connection
        user_id: User ID
        user_orders: Optional list of user orders (if already fetched)
        
    Returns:
        Dictionary with 'categories', 'tags', and 'category_counts'
    """
    if user_orders is None:
        orders_col = get_order_collection(db)
        user_orders = list(orders_col.find({
            'user_id': user_id,
            'status': {'$nin': ['Cancelled', 'Failed']}
        }))
    
    categories = set()
    tags = set()
    category_counts = {}
    
    # Extract metadata from order items
    for order in user_orders:
        for item in order.get('items', []):
            # Get product details if available in order item metadata
            item_category = item.get('category', '')
            item_tags = item.get('tags', [])
            # Check both 'name' and 'product_name' (cart items use 'product_name')
            item_name = item.get('product_name') or item.get('name', '')
            
            if item_category:
                categories.add(item_category)
                category_counts[item_category] = category_counts.get(item_category, 0) + item.get('quantity', 1)
            
            if isinstance(item_tags, list):
                tags.update(item_tags)
            
            # If metadata not in item, try to infer from name
            if not item_category and item_name:
                # Extract keywords from product name
                name_lower = item_name.lower()
                if 'cake' in name_lower and 'cupcake' not in name_lower:
                    categories.add('Cakes')
                    category_counts['Cakes'] = category_counts.get('Cakes', 0) + item.get('quantity', 1)
                elif 'cupcake' in name_lower:
                    categories.add('Cupcakes')
                    category_counts['Cupcakes'] = category_counts.get('Cupcakes', 0) + item.get('quantity', 1)
                elif 'cookie' in name_lower:
                    categories.add('Cookies')
                    category_counts['Cookies'] = category_counts.get('Cookies', 0) + item.get('quantity', 1)

    
    return {
        'categories': list(categories),
        'tags': list(tags),
        'category_counts': category_counts
    }


def _get_products_by_categories_and_tags(
    db,
    categories: List[str],
    tags: List[str],
    limit: int = 50
) -> List[Dict[str, Any]]:
    """
    Find active products matching specified categories and tags.
    
    Args:
        db: Database connection
        categories: List of categories to match
        tags: List of tags to match
        limit: Maximum number of products to return
        
    Returns:
        List of product documents
    """
    products_col = get_product_collection(db)
    
    # Build query: match products in these categories OR with these tags
    query = {
        'status': 'active',
        '$or': []
    }
    
    if categories:
        query['$or'].append({'category': {'$in': categories}})
    
    if tags:
        query['$or'].append({'tags': {'$in': tags}})
    
    # If no categories or tags, return empty
    if not query['$or']:
        return []
    
    # Fetch products
    products = list(products_col.find(query).limit(limit))
    return [serialize_product(p) for p in products]


def _get_valid_popular_products(db, limit: int = 10) -> List[Dict[str, Any]]:
    """
    Get popular products that are currently active in the database.
    
    Args:
        db: Database connection
        limit: Maximum number of recommendations
        
    Returns:
        List of popular products that exist and are active
    """
    from models.recommend_model import get_popular_products
    
    # Fetch more than limit to account for filtered products
    candidates = get_popular_products(db, limit=limit * 3)
    
    if not candidates:
        return []
        
    # Get valid product IDs
    candidate_ids = [ObjectId(c['_id']) for c in candidates]
    products_col = get_product_collection(db)
    
    # Find which candidates are active
    valid_products = list(products_col.find(
        {
            '_id': {'$in': candidate_ids},
            'status': 'active'
        },
        {'_id': 1}
    ))
    
    valid_ids = {str(p['_id']) for p in valid_products}
    
    # Filter candidates
    valid_candidates = [
        c for c in candidates 
        if c['_id'] in valid_ids
    ]
    
    return valid_candidates[:limit]


def get_personalized_recommendations(
    db,
    user_id: str,
    limit: int = 10,
) -> List[Dict[str, Any]]:
    """
    Get personalized product recommendations for a user using hybrid approach:
    - 30% TF-IDF similarity (content-based)
    - 70% Behavior analysis (interaction patterns, category preferences)
    
    Args:
        db: Database connection
        user_id: User ID
        limit: Maximum number of recommendations
        
    Returns:
        List of recommended products with similarity scores
    """
    if not user_id:
        # Fallback to popular products for anonymous users
        popular = _get_valid_popular_products(db, limit=limit)
        return [{'product_id': p['_id'], 'score': p.get('count', 0), 'type': 'popularity'} for p in popular]
    
    # Get user behavior profile
    user_behavior = get_user_behavior_profile(db, user_id)
    
    # Enrich with order history (purchased products from orders)
    try:
        orders_col = get_order_collection(db)
        # Find completed/pending orders for this user
        user_orders = list(orders_col.find({
            'user_id': user_id,
            'status': {'$nin': ['Cancelled', 'Failed']}
        }))
        
        purchased_from_orders = set()
        for order in user_orders:
            for item in order.get('items', []):
                pid = item.get('product_id')
                if pid:
                    purchased_from_orders.add(str(pid))
        
        # Add to user_behavior purchased_products
        current_purchased = set(user_behavior.get('purchased_products', []))
        user_behavior['purchased_products'] = list(current_purchased.union(purchased_from_orders))
        
    except Exception as e:
        print(f"Error fetching order history for recommendations: {e}")

    # Add user_id to behavior dict for reference
    user_behavior['user_id'] = user_id
    
    # Get products user has interacted with (prioritize purchased > cart > clicked > viewed)
    user_product_ids = []
    user_product_ids.extend(user_behavior.get('purchased_products', []))
    user_product_ids.extend(user_behavior.get('cart_products', []))
    user_product_ids.extend(user_behavior.get('clicked_products', []))
    user_product_ids.extend(user_behavior.get('viewed_products', []))
    
    # Remove duplicates while preserving order
    seen = set()
    user_product_ids = [pid for pid in user_product_ids if pid not in seen and not seen.add(pid)]
    
    # Limit to most recent 20 products for efficiency
    user_product_ids = user_product_ids[:20]
    
    if not user_product_ids:
        # No user interactions - return popular products
        popular = _get_valid_popular_products(db, limit=limit)
        return [{'product_id': p['_id'], 'score': p.get('count', 0), 'type': 'popularity'} for p in popular]
    
    # Fetch user's products from database
    products_col = get_product_collection(db)
    user_products = []
    
    for product_id in user_product_ids:
        try:
            obj_id = ObjectId(product_id)
            product = products_col.find_one({'_id': obj_id, 'status': 'active'})
            if product:
                user_products.append(serialize_product(product))
        except Exception:
            continue
    
    # Enrich user_products with order history metadata if we have missing/deleted products
    # or just to reinforce preferences
    found_ids = {str(p['_id']) for p in user_products}
    
    # Always try to extract metadata from order history to enrich user_products
    try:
        order_metadata = _extract_metadata_from_orders(db, user_id, user_orders)
        categories = order_metadata.get('categories', [])
        tags = order_metadata.get('tags', [])
        
        if categories or tags:
            # Find active products matching these categories/tags
            similar_products = _get_products_by_categories_and_tags(
                db, 
                categories, 
                tags, 
                limit=10
            )
            
            # Add these similar products to user_products if not already present
            # This acts as a proxy for the deleted products and reinforces preferences
            added_count = 0
            for sp in similar_products:
                if str(sp['_id']) not in found_ids:
                    user_products.append(sp)
                    found_ids.add(str(sp['_id']))
                    added_count += 1
            
            if added_count > 0:
                print(f"[RECOMMEND] Enriched profile with {added_count} proxy products from order history")
                
    except Exception as e:
        print(f"[RECOMMEND] Error enriching from orders: {e}")
    
    if not user_products:
        # User products not found even after enrichment - return popular
        print(f"[RECOMMEND] No user products found after enrichment, returning popular")
        popular = _get_valid_popular_products(db, limit=limit)
        return [{'product_id': p['_id'], 'score': p.get('count', 0), 'type': 'popularity'} for p in popular]
    
    # Get all active products as candidates
    candidate_products = _get_active_products(db)
    
    if not candidate_products:
        return []
    
    # Calculate TF-IDF similarity (30% weight)
    tfidf_results = _calculate_tfidf_similarity(user_products, candidate_products)
    
    # Calculate behavior-based scores (70% weight)
    behavior_scores_dict = _calculate_behavior_score(
        candidate_products, 
        user_behavior, 
        user_products, 
        db
    )
    
    # Combine TF-IDF (30%) + Behavior (70%)
    combined_results = _combine_tfidf_and_behavior(tfidf_results, behavior_scores_dict)
    
    # Return top recommendations with scores
    recommendations = []
    for product_id, score in combined_results[:limit]:
        recommendations.append({
            'product_id': product_id,
            'score': round(score, 4),
            'type': 'personalized',
        })
    
    return recommendations
    



def get_popular_recommendations(db, limit: int = 10) -> List[Dict[str, Any]]:
    """
    Get popular products based on interaction counts (non-personalized).
    
    Args:
        db: Database connection
        limit: Maximum number of recommendations
        
    Returns:
        List of popular products
    """
    popular = _get_valid_popular_products(db, limit=limit)
    return [
        {
            'product_id': p['_id'],
            'score': p.get('count', 0),
            'type': 'popularity',
        }
        for p in popular
    ]

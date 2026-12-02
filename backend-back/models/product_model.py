from datetime import datetime
from typing import Any, Dict, List, Optional

from bson import ObjectId


COLLECTION_NAME = 'products'


def get_collection(db):
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    col = get_collection(db)
    # Unique index on slug
    col.create_index('slug', unique=True, sparse=True)
    # Filtering indexes
    col.create_index('category')
    col.create_index('status')
    # Text search over name, description, tags
    col.create_index([('name', 'text'), ('description', 'text'), ('tags', 'text')])


ALLOWED_STATUSES = {'active', 'out-of-stock', 'hidden'}


def normalize_product_payload(payload: Dict[str, Any], *, for_update: bool = False) -> Dict[str, Any]:
    now = datetime.utcnow()
    doc: Dict[str, Any] = {}

    def slugify(value: Optional[str]) -> Optional[str]:
        if not value:
            return None
        return '-'.join(''.join(ch.lower() if ch.isalnum() else ' ' for ch in value).split())

    if not for_update:
        doc['created_at'] = now
    doc['updated_at'] = now

    if 'name' in payload:
        name = payload.get('name')
        if isinstance(name, str):
            doc['name'] = name.strip()

    if 'slug' in payload or (not for_update and 'name' in payload):
        base = payload.get('slug') or payload.get('name')
        s = slugify(base)
        if s:
            doc['slug'] = s

    if 'description' in payload:
        doc['description'] = payload.get('description')

    if 'category' in payload:
        doc['category'] = payload.get('category')

    if 'tags' in payload:
        tags = payload.get('tags') or []
        if isinstance(tags, list):
            doc['tags'] = [str(t).strip() for t in tags]

    if 'attributes' in payload:
        attrs = payload.get('attributes') or {}
        if isinstance(attrs, dict):
            doc['attributes'] = attrs

    if 'price' in payload:
        try:
            doc['price'] = float(payload.get('price'))
        except (TypeError, ValueError):
            pass

    if 'compare_at_price' in payload:
        try:
            doc['compare_at_price'] = float(payload.get('compare_at_price'))
        except (TypeError, ValueError):
            pass

    if 'stock_qty' in payload:
        try:
            doc['stock_qty'] = int(payload.get('stock_qty'))
        except (TypeError, ValueError):
            pass

    if 'status' in payload:
        status = str(payload.get('status')).strip().lower()
        if status in ALLOWED_STATUSES:
            doc['status'] = status

    if 'images' in payload:
        images = payload.get('images') or []
        if isinstance(images, list):
            norm_images: List[Dict[str, Any]] = []
            for img in images:
                if not isinstance(img, dict):
                    continue
                norm_images.append({
                    'url': str(img.get('url')) if img.get('url') is not None else None,
                    'alt': str(img.get('alt')) if img.get('alt') is not None else None,
                    'is_primary': bool(img.get('is_primary')),
                })
            doc['images'] = norm_images

    return doc


def serialize_product(doc: Dict[str, Any]) -> Dict[str, Any]:
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    return d



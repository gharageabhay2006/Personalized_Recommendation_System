import os
import uuid
from typing import Any, Dict, List, Optional
from werkzeug.utils import secure_filename

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def save_uploaded_file(file, upload_dir: str) -> Optional[str]:
    """
    Save uploaded file to directory and return relative path.
    
    Args:
        file: Flask FileStorage object
        upload_dir: Directory path where file should be saved
        
    Returns:
        Relative file path (e.g., '/uploads/products/abc123.jpg') or None if error
    """
    if not file or not file.filename:
        return None
    
    if not allowed_file(file.filename):
        return None
    
    # Ensure upload directory exists
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    ext = file.filename.rsplit('.', 1)[1].lower()
    unique_filename = f"{uuid.uuid4().hex}.{ext}"
    secure_name = secure_filename(unique_filename)
    
    # Save file
    filepath = os.path.join(upload_dir, secure_name)
    file.save(filepath)
    
    # Return relative path (for URL)
    # Extract relative path from upload_dir (assuming it contains 'uploads')
    if 'uploads' in upload_dir:
        rel_path = upload_dir.split('uploads', 1)[1].replace('\\', '/')
        return f"/uploads{rel_path}/{secure_name}"
    
    return f"/uploads/products/{secure_name}"


def parse_formdata_to_product_payload(request, upload_base_dir: str) -> Dict[str, Any]:
    """
    Parse Flask request FormData and convert to product payload format.
    Handles both form fields and file uploads.
    
    Args:
        request: Flask request object
        upload_base_dir: Base directory for uploads (e.g., 'uploads/products')
        
    Returns:
        Dict suitable for product_service functions
    """
    payload: Dict[str, Any] = {}
    
    # Parse text fields
    for key in request.form:
        value = request.form.get(key)
        
        # Handle JSON-encoded fields (like tags, attributes, images)
        if key in ('tags', 'attributes', 'images') and value:
            try:
                import json
                payload[key] = json.loads(value)
            except (json.JSONDecodeError, ValueError):
                # If not valid JSON, treat as plain string
                payload[key] = value
        elif key in ('price', 'compare_at_price'):
            try:
                if value and value.strip():  # Only parse non-empty values
                    payload[key] = float(value)
            except (ValueError, TypeError):
                pass
        elif key == 'stock_qty':
            try:
                if value and value.strip():  # Only parse non-empty values
                    payload[key] = int(value)
            except (ValueError, TypeError):
                pass
        else:
            # Store all other fields (including empty strings)
            payload[key] = value
    
    # Handle file uploads
    uploaded_images: List[Dict[str, Any]] = []
    
    # Get all files (support multiple files with same key or different keys)
    # Common keys: 'images', 'imageFiles', 'files', or any other key
    file_keys = list(request.files.keys())
    
    for file_key in file_keys:
        files_list = request.files.getlist(file_key)
        
        for idx, file in enumerate(files_list):
            if file and file.filename:
                file_path = save_uploaded_file(file, upload_base_dir)
                if file_path:
                    uploaded_images.append({
                        'url': file_path,
                        'alt': file.filename.rsplit('.', 1)[0],  # Use filename without extension as alt
                        'is_primary': idx == 0 and len(uploaded_images) == 0  # First uploaded image is primary
                    })
    
    # Merge uploaded images with any existing images from form data
    if uploaded_images:
        existing_images = payload.get('images', [])
        if isinstance(existing_images, list):
            # Check if any existing image is marked as primary
            has_primary = any(
                img.get('is_primary') 
                for img in existing_images 
                if isinstance(img, dict)
            )
            # If no primary exists, mark first uploaded image as primary
            if uploaded_images and not has_primary:
                uploaded_images[0]['is_primary'] = True
            payload['images'] = existing_images + uploaded_images
        else:
            payload['images'] = uploaded_images
    
    return payload


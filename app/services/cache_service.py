"""
Redis caching service for public events and frequently accessed data
"""
import json
from typing import Optional, Any
from datetime import timedelta


class CacheService:
    """Redis-based caching service"""
    
    def __init__(self, redis_client):
        self.redis = redis_client
        self.default_ttl = 300  # 5 minutes default TTL
    
    def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        if not self.redis:
            return None
        
        try:
            value = self.redis.get(key)
            if value:
                return json.loads(value)
            return None
        except Exception as e:
            print(f"Cache get error: {e}")
            return None
    
    def set(self, key: str, value: Any, ttl: int = None) -> bool:
        """Set value in cache with optional TTL (seconds)"""
        if not self.redis:
            return False
        
        try:
            ttl = ttl or self.default_ttl
            serialized = json.dumps(value, default=str)
            self.redis.setex(key, ttl, serialized)
            return True
        except Exception as e:
            print(f"Cache set error: {e}")
            return False
    
    def delete(self, key: str) -> bool:
        """Delete key from cache"""
        if not self.redis:
            return False
        
        try:
            self.redis.delete(key)
            return True
        except Exception as e:
            print(f"Cache delete error: {e}")
            return False
    
    def clear_pattern(self, pattern: str) -> bool:
        """Delete all keys matching pattern"""
        if not self.redis:
            return False
        
        try:
            keys = self.redis.keys(pattern)
            if keys:
                self.redis.delete(*keys)
            return True
        except Exception as e:
            print(f"Cache clear error: {e}")
            return False
    
    def get_public_events(self, page: int, per_page: int):
        """Get cached public events list"""
        key = f"public:events:page:{page}:per_page:{per_page}"
        return self.get(key)
    
    def set_public_events(self, page: int, per_page: int, data: dict, ttl: int = 180):
        """Cache public events list (3 minutes default)"""
        key = f"public:events:page:{page}:per_page:{per_page}"
        return self.set(key, data, ttl)
    
    def invalidate_public_events(self):
        """Clear all public events cache when events are updated"""
        return self.clear_pattern("public:events:*")
    
    def get_event_tickets(self, event_id: int):
        """Get cached event tickets"""
        key = f"event:{event_id}:tickets"
        return self.get(key)
    
    def set_event_tickets(self, event_id: int, data: dict, ttl: int = 60):
        """Cache event tickets (1 minute default)"""
        key = f"event:{event_id}:tickets"
        return self.set(key, data, ttl)
    
    def invalidate_event_cache(self, event_id: int):
        """Clear cache for specific event"""
        self.delete(f"event:{event_id}:tickets")
        self.invalidate_public_events()


# Global cache service instance (initialized in create_app)
cache_service = None
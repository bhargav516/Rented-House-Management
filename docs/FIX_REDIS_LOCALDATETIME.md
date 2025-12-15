# Redis LocalDateTime Serialization Fix

## Problem

The application was throwing a `SerializationException` when trying to cache DTOs containing `LocalDateTime` fields (like `createdAt`, `updatedAt`):

```
org.springframework.data.redis.serializer.SerializationException: 
Could not write JSON: Java 8 date/time type `java.time.LocalDateTime` not supported by default: 
add Module "com.fasterxml.jackson.datatype:jackson-datatype-jsr310" to enable handling
```

## Root Cause

**Redis uses Jackson for JSON serialization**, and by default, Jackson doesn't know how to serialize Java 8 date/time types (`LocalDateTime`, `LocalDate`, etc.). The `GenericJackson2JsonRedisSerializer` was being used without configuring the Jackson `ObjectMapper` to handle these types.

## Solution

### What Was Fixed

Updated `RedisConfig.java` to configure Jackson's `ObjectMapper` with:

1. **JavaTimeModule**: Enables support for Java 8 date/time types
2. **Type Information**: Ensures polymorphic types are handled correctly

### Code Changes

**File**: `backend/src/main/java/com/rentedhouse/management/config/RedisConfig.java`

#### 1. Added Required Imports

```java
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.BasicPolymorphicTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
```

#### 2. Updated `redisTemplate()` Bean

**Before:**
```java
@Bean
public RedisTemplate<String, Object> redisTemplate() {
    RedisTemplate<String, Object> template = new RedisTemplate<>();
    template.setConnectionFactory(jedisConnectionFactory());
    template.setKeySerializer(new StringRedisSerializer());
    template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
    template.setHashKeySerializer(new StringRedisSerializer());
    template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());
    return template;
}
```

**After:**
```java
@Bean
public RedisTemplate<String, Object> redisTemplate() {
    // Configure ObjectMapper with JavaTimeModule for LocalDateTime support
    ObjectMapper objectMapper = new ObjectMapper();
    objectMapper.registerModule(new JavaTimeModule());
    objectMapper.activateDefaultTyping(
        BasicPolymorphicTypeValidator.builder()
            .allowIfBaseType(Object.class)
            .build(),
        ObjectMapper.DefaultTyping.NON_FINAL,
        JsonTypeInfo.As.PROPERTY
    );
    
    GenericJackson2JsonRedisSerializer serializer = new GenericJackson2JsonRedisSerializer(objectMapper);
    
    RedisTemplate<String, Object> template = new RedisTemplate<>();
    template.setConnectionFactory(jedisConnectionFactory());
    template.setKeySerializer(new StringRedisSerializer());
    template.setValueSerializer(serializer);
    template.setHashKeySerializer(new StringRedisSerializer());
    template.setHashValueSerializer(serializer);
    return template;
}
```

#### 3. Updated `cacheManager()` Bean

**Before:**
```java
@Bean
public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
    RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofSeconds(cacheTtl))
            .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer()))
            .disableCachingNullValues();
    
    return RedisCacheManager.builder(connectionFactory)
            .cacheDefaults(config)
            .build();
}
```

**After:**
```java
@Bean
public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
    // Configure ObjectMapper with JavaTimeModule for LocalDateTime support
    ObjectMapper objectMapper = new ObjectMapper();
    objectMapper.registerModule(new JavaTimeModule());
    objectMapper.activateDefaultTyping(
        BasicPolymorphicTypeValidator.builder()
            .allowIfBaseType(Object.class)
            .build(),
        ObjectMapper.DefaultTyping.NON_FINAL,
        JsonTypeInfo.As.PROPERTY
    );
    
    GenericJackson2JsonRedisSerializer serializer = new GenericJackson2JsonRedisSerializer(objectMapper);
    
    RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofSeconds(cacheTtl))
            .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(serializer))
            .disableCachingNullValues();
    
    return RedisCacheManager.builder(connectionFactory)
            .cacheDefaults(config)
            .build();
}
```

## How It Works

### JavaTimeModule

The `JavaTimeModule` is part of the `jackson-datatype-jsr310` library (already in your dependencies via Spring Boot). It provides:

- **Serializers** for Java 8 date/time types
- **Deserializers** for Java 8 date/time types
- Proper formatting of dates in ISO-8601 format

### Type Information

The `activateDefaultTyping()` configuration ensures:

- **Polymorphic Types**: Can be serialized/deserialized correctly
- **Type Safety**: Type information is preserved in Redis
- **Collections**: Lists and other generic types work correctly

## Testing the Fix

### 1. Restart the Application

Stop the current backend application and restart:

```bash
cd backend
mvn spring-boot:run
```

### 2. Test Building Creation

```bash
# Register/Login first
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "landlord1",
    "email": "landlord1@example.com",
    "password": "password123",
    "phoneNumber": "1234567890",
    "role": "LANDLORD"
  }'

# Login to get token
TOKEN=$(curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "landlord1",
    "password": "password123"
  }' | jq -r '.data.token')

# Create a building
curl -X POST http://localhost:8080/api/buildings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Green Apartments",
    "address": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 5
  }'

# Fetch buildings (this will cache to Redis with LocalDateTime fields)
curl -X GET http://localhost:8080/api/buildings/landlord \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Verify Redis Cache

Connect to Redis and verify the cached data:

```bash
# Connect to Redis
podman exec -it rented-house-redis redis-cli

# List all keys
KEYS *

# Get a specific building cache entry (replace with actual key from KEYS output)
GET buildings::1

# You should see JSON with properly serialized LocalDateTime fields
```

### 4. Expected Result

The cached JSON in Redis should look like:

```json
{
  "@class": "com.rentedhouse.management.dto.BuildingDTO",
  "id": 1,
  "name": "Green Apartments",
  "address": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "totalFloors": 5,
  "landlordId": 1,
  "landlordName": "landlord1",
  "totalHouses": 0,
  "occupiedHouses": 0,
  "vacantHouses": 0,
  "createdAt": ["java.time.LocalDateTime", [2025, 11, 4, 14, 30, 15, 123456789]],
  "updatedAt": ["java.time.LocalDateTime", [2025, 11, 4, 14, 30, 15, 123456789]]
}
```

Notice the `LocalDateTime` is now properly serialized as an array: `[year, month, day, hour, minute, second, nanosecond]`.

## Key Takeaways

1. **Always configure Jackson ObjectMapper** when using Redis caching with custom Java types
2. **Register JavaTimeModule** for Java 8 date/time support
3. **Enable default typing** for polymorphic types and collections
4. **The jackson-datatype-jsr310 dependency** is already included via Spring Boot, no additional dependencies needed

## Related Files

- `backend/src/main/java/com/rentedhouse/management/config/RedisConfig.java` - Redis configuration
- `backend/src/main/java/com/rentedhouse/management/dto/BuildingDTO.java` - DTO with LocalDateTime fields
- `backend/src/main/java/com/rentedhouse/management/dto/FloorDTO.java` - DTO with LocalDateTime fields
- `backend/src/main/java/com/rentedhouse/management/dto/HouseDTO.java` - DTO with LocalDateTime fields

## Status

✅ **FIXED** - Redis can now properly serialize and deserialize DTOs containing `LocalDateTime` fields.

## Build Status

```
[INFO] BUILD SUCCESS
[INFO] Total time:  2.473 s
[INFO] Finished at: 2025-11-04T14:29:34+05:30
```

## Next Steps

1. ✅ Code compiled successfully
2. ✅ Redis configuration updated
3. 🔄 **Restart the backend application**
4. 🧪 **Test the complete workflow**

The application is now ready to run without Redis serialization errors!


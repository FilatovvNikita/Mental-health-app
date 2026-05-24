import hashlib
import os

def hash_password(password: str) -> str:
    """Хешує пароль за допомогою SHA-256 та випадкової солі"""
    salt = os.urandom(16) # Геруємо 16 випадкових байт солі
    # Об'єднуємо сіль та пароль і хешуємо
    pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    # Зберігаємо сіль разом з хешем у форматі hex, розділивши їх двокрапкою
    return f"{salt.hex()}:{pwd_hash.hex()}"

def verify_password(stored_password: str, provided_password: str) -> bool:
    """Перевіряє, чи збігається введений пароль із тим, що в БД"""
    try:
        salt_hex, hash_hex = stored_password.split(':')
        salt = bytes.fromhex(salt_hex)
        # Хешуємо введений пароль з тією ж сіллю
        pwd_hash = hashlib.pbkdf2_hmac('sha256', provided_password.encode('utf-8'), salt, 100000)
        return pwd_hash.hex() == hash_hex
    except ValueError:
        return False
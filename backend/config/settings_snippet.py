# இந்த snippet-ஐ உங்கள் config/settings.py-ல் சரியான பகுதிகளில் merge செய்யவும்.
# ஏற்கெனவே உள்ள INSTALLED_APPS / MIDDLEWARE / DATABASES-ஐ முழுமையாக duplicate செய்ய வேண்டாம்.

INSTALLED_APPS = [
    # உங்கள் ஏற்கெனவே உள்ள Django apps...
    "rest_framework",
    "corsheaders",
    "donations",
]

MIDDLEWARE = [
    # CorsMiddleware, CommonMiddleware-க்கு முன் வர வேண்டும்.
    "corsheaders.middleware.CorsMiddleware",
    # உங்கள் ஏற்கெனவே உள்ள middleware...
]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "foodwaste",
        "USER": "postgres",
        "PASSWORD": "உங்கள்_PostgreSQL_password",
        "HOST": "localhost",
        "PORT": "5432",
    }
}

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

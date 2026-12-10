# Don't Waste Food — Full Stack Project

இந்த starter project-ல்:
- React + Vite frontend
- Django REST Framework backend
- PostgreSQL database
- Food donation create/list
- Donation status display
- Responsive UI

## முக்கியம்
நீங்கள் ஏற்கெனவே உருவாக்கிய project-ல் database `foodwaste`, app `donations`, Django project `config` என்று உள்ளது. இந்த package-ல் உள்ள files-ஐ உங்கள் project-க்கு ஒப்பிட்டு copy செய்யுங்கள். ஏற்கெனவே உள்ள `venv`, database, migrations ஆகியவற்றை delete செய்ய வேண்டாம்.

## 1. Backend packages install செய்ய
உங்கள் Django project folder-ல் (உதா: `D:\djangoo\FoodWaste`) terminal திறந்து, virtual environment activate செய்து:

```powershell
pip install -r requirements.txt
```

## 2. PostgreSQL settings
`config/settings.py`-ல் `DATABASES` பகுதியை கீழே உள்ள மாதிரி அமைக்கவும். உங்கள் PostgreSQL password-ஐ code-ல் வெளியிட வேண்டாம்; உங்கள் சொந்த password-ஐ மட்டும் நிரப்பவும்.

```python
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
```

`INSTALLED_APPS`-ல் இவை இருக்க வேண்டும்:
```python
"rest_framework",
"corsheaders",
"donations",
```

`MIDDLEWARE`-ல் `CorsMiddleware`-ஐ `CommonMiddleware`-க்கு முன்பாக சேர்க்கவும்:
```python
"corsheaders.middleware.CorsMiddleware",
```

`settings.py`-ன் இறுதியில்:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

## 3. Backend files
இந்த package-இல் உள்ள:
- `backend/donations/models.py`
- `backend/donations/serializers.py`
- `backend/donations/views.py`
- `backend/donations/urls.py`
- `backend/config/urls.py`
ஆகியவற்றை உங்கள் project-இல் உள்ள அதே இடங்களில் வைத்து ஒப்பிட்டு update செய்யவும்.

பிறகு terminal-ல்:
```powershell
python manage.py makemigrations donations
python manage.py migrate
python manage.py runserver
```

API address:
`http://127.0.0.1:8000/api/donations/`

## 4. Frontend install/run
`frontend` folder-க்கு செல்லவும்:
```powershell
cd frontend
npm install
npm run dev
```

Vite காட்டும் URL-ஐ browser-ல் திறக்கவும்; பொதுவாக `http://localhost:5173`.

## 5. Test செய்வது
1. Website-ல் **Donate Food** அழுத்தவும்.
2. Food name, quantity, pickup location, expiry date கொடுத்து submit செய்யவும்.
3. Donation database-ல் சேமிக்கப்பட்டு Available Food பகுதியில் தோன்றும்.
4. Backend terminal-ல் Django server ஓடிக்கொண்டிருக்க வேண்டும்; frontend terminal-ல் Vite server ஓடிக்கொண்டிருக்க வேண்டும்.

## API endpoints
- `GET /api/donations/` — donation list
- `POST /api/donations/` — புதிய donation
- `GET /api/donations/<id>/` — donation details
- `PATCH /api/donations/<id>/` — status உள்ளிட்ட fields update
- `DELETE /api/donations/<id>/` — donation delete

## Production பாதுகாப்பு
இந்த starter-ல் local development-க்கு ஏற்ற settings உள்ளன. Production-க்கு deploy செய்யும்போது `DEBUG=False`, secure secret key, environment variables, proper allowed hosts, authentication, permissions, expiry validation ஆகியவற்றை அமைக்க வேண்டும்.

# Backend

Backend Django REST untuk website SD Muhammadiyah Al Kautsar PK Kartasura.

## Menjalankan

Persyaratan: Python 3.13 dan `uv`.

```powershell
uv sync
uv run python manage.py migrate
uv run python manage.py runserver
```

Konfigurasi environment dan pengaturan deployment ada di `config/settings.py`.

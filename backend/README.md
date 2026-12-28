# Backend

Backend Django 6 + Django REST Framework untuk website **SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura**.

## Menjalankan Lokal

Persyaratan: Python 3.13 dan `uv`.

```powershell
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data --reset
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

## Pengujian

```powershell
uv run python manage.py test
```

Konfigurasi environment tersedia pada `.env.example` dan pengaturan utama ada di `config/settings.py`.

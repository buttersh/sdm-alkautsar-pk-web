import json
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.utils.dateparse import parse_datetime

from website.models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)


def _parse_aware_datetime(value: str):
    dt = parse_datetime(value)
    if dt is None:
        return timezone.now()
    if timezone.is_naive(dt):
        return timezone.make_aware(dt, timezone.get_current_timezone())
    return dt


class Command(BaseCommand):
    help = "Mengisi database dengan data riil dan gambar dari website/seed_assets/."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Hapus data lama (kecuali pesan masuk & user) sebelum mengisi ulang.",
        )

    def _attach_image(self, instance, field_name: str, filename: str | None, images_dir: Path):
        if not filename:
            return
        img_path = images_dir / filename
        if not img_path.exists():
            self.stdout.write(self.style.WARNING(f"  [Lewati gambar] File tidak ditemukan: {img_path.name}"))
            return
        field = getattr(instance, field_name)
        if field and field.name:
            try:
                if field.storage.exists(field.name):
                    return
            except Exception:
                return
        with img_path.open("rb") as f:
            field.save(img_path.name, File(f), save=True)

    def handle(self, *args, **options):
        assets_dir = Path(__file__).resolve().parents[2] / "seed_assets"
        data_file = assets_dir / "data.json"
        images_dir = assets_dir / "images"

        if not data_file.exists():
            self.stderr.write(self.style.ERROR(f"File tidak ditemukan: {data_file}"))
            return

        payload = json.loads(data_file.read_text(encoding="utf-8"))

        if options["reset"]:
            Pengurus.objects.all().delete()
            Layanan.objects.all().delete()
            Berita.objects.all().delete()
            Agenda.objects.all().delete()
            TautanTerkait.objects.all().delete()
            Profil.objects.all().delete()
            self.stdout.write("Data lama dibersihkan.")

        # 1. Profil (wajib maksimal 1 baris)
        profil_data = dict(payload.get("profil", {}))
        hero_img = profil_data.pop("gambar_utama", None)
        if profil_data:
            profil = Profil.objects.first()
            if profil is None:
                profil = Profil.objects.create(**profil_data)
            else:
                for key, val in profil_data.items():
                    setattr(profil, key, val)
                profil.save()
            self._attach_image(profil, "gambar_utama", hero_img, images_dir)
            self.stdout.write(self.style.SUCCESS(f"Profil siap: {profil.nama}"))

        # 2. Pengurus
        for item in payload.get("pengurus", []):
            item_data = dict(item)
            foto = item_data.pop("foto", None)
            obj, _ = Pengurus.objects.update_or_create(
                nama=item_data["nama"],
                jabatan=item_data["jabatan"],
                defaults=item_data,
            )
            self._attach_image(obj, "foto", foto, images_dir)
        self.stdout.write(self.style.SUCCESS(f"Pengurus tersimpan: {Pengurus.objects.count()}"))

        # 3. Layanan / Program
        for item in payload.get("layanan", []):
            item_data = dict(item)
            gambar = item_data.pop("gambar", None)
            obj, _ = Layanan.objects.update_or_create(
                nama=item_data["nama"],
                defaults=item_data,
            )
            self._attach_image(obj, "gambar", gambar, images_dir)
        self.stdout.write(self.style.SUCCESS(f"Layanan tersimpan: {Layanan.objects.count()}"))

        # 4. Berita
        for item in payload.get("berita", []):
            item_data = dict(item)
            gambar = item_data.pop("gambar_sampul", None)
            if "tanggal_terbit" in item_data:
                item_data["tanggal_terbit"] = _parse_aware_datetime(item_data["tanggal_terbit"])
            obj, _ = Berita.objects.update_or_create(
                judul=item_data["judul"],
                defaults=item_data,
            )
            self._attach_image(obj, "gambar_sampul", gambar, images_dir)
        self.stdout.write(self.style.SUCCESS(f"Berita tersimpan: {Berita.objects.count()}"))

        # 5. Agenda
        for item in payload.get("agenda", []):
            item_data = dict(item)
            item_data["waktu_mulai"] = _parse_aware_datetime(item_data["waktu_mulai"])
            Agenda.objects.update_or_create(
                nama_kegiatan=item_data["nama_kegiatan"],
                waktu_mulai=item_data["waktu_mulai"],
                defaults=item_data,
            )
        self.stdout.write(self.style.SUCCESS(f"Agenda tersimpan: {Agenda.objects.count()}"))

        # 6. Tautan Terkait
        for item in payload.get("tautan", []):
            TautanTerkait.objects.update_or_create(
                url=item["url"],
                defaults={"nama": item["nama"], "urutan": item.get("urutan", 0)},
            )
        self.stdout.write(self.style.SUCCESS(f"Tautan terkait tersimpan: {TautanTerkait.objects.count()}"))
        self.stdout.write(self.style.SUCCESS("Seeding selesai!"))
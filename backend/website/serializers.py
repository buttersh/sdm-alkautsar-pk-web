from rest_framework import serializers

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class ProfilSerializer(serializers.ModelSerializer):
    misi_list = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "angka_1_label",
            "angka_1_nilai",
            "angka_2_label",
            "angka_2_nilai",
            "angka_3_label",
            "angka_3_nilai",
            "angka_penting",
            "diperbarui_pada",
        ]

    def get_misi_list(self, obj) -> list[str]:
        return [baris.strip() for baris in obj.misi.splitlines() if baris.strip()]

    def get_angka_penting(self, obj) -> list[dict[str, str]]:
        pasangan = [
            (obj.angka_1_label, obj.angka_1_nilai),
            (obj.angka_2_label, obj.angka_2_nilai),
            (obj.angka_3_label, obj.angka_3_nilai),
        ]
        return [
            {"label": label, "nilai": nilai}
            for label, nilai in pasangan
            if label and nilai
        ]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
        ]


class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
            "dibuat_pada",
            "diperbarui_pada",
        ]
        read_only_fields = ["id", "slug", "dibuat_pada", "diperbarui_pada"]

    def validate_judul(self, value: str) -> str:
        bersih = value.strip()
        if len(bersih) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return bersih

    def validate_gambar_sampul(self, value):
        max_bytes = 4 * 1024 * 1024
        if value and value.size > max_bytes:
            raise serializers.ValidationError(
                "Ukuran gambar sampul maksimal 4 MB agar aman diunggah ke server."
            )
        return value


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]


class PesanMasukCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]
        read_only_fields = ["id", "waktu_kirim"]

    def validate_nama(self, value: str) -> str:
        bersih = value.strip()
        if len(bersih) < 2:
            raise serializers.ValidationError("Nama pengirim minimal 2 karakter.")
        return bersih

    def validate_subjek(self, value: str) -> str:
        bersih = value.strip()
        if len(bersih) < 3:
            raise serializers.ValidationError("Subjek pesan minimal 3 karakter.")
        return bersih

    def validate_pesan(self, value: str) -> str:
        bersih = value.strip()
        if len(bersih) < 20:
            raise serializers.ValidationError("Isi pesan minimal 20 karakter.")
        return bersih


class PesanMasukKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = [
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
            "sudah_dibaca",
        ]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]
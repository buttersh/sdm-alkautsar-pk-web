from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AgendaViewSet,
    BeritaKelolaViewSet,
    BeritaPublicViewSet,
    LayananViewSet,
    PengurusViewSet,
    PesanMasukCreateView,
    PesanMasukKelolaViewSet,
    ProfilDetailView,
    TautanTerkaitViewSet,
)

router = DefaultRouter()
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaPublicViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanTerkaitViewSet, basename="tautan")
router.register("kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/pesan", PesanMasukKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", ProfilDetailView.as_view(), name="profil-detail"),
    path("pesan/", PesanMasukCreateView.as_view(), name="pesan-create"),
    path("", include(router.urls)),
]
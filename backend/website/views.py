from django.http import Http404
from django.utils import timezone
from rest_framework import filters, generics, mixins, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .permissions import IsStaffPengurus
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaPublicSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukCreateSerializer,
    PesanMasukKelolaSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)
from .throttling import PesanMasukIPThrottle


class BeritaPagination(PageNumberPagination):
    page_size = 6
    page_size_query_param = None


class ProfilDetailView(generics.RetrieveAPIView):
    """Mengembalikan satu objek Profil organisasi (bukan list)."""

    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        profil = Profil.objects.first()
        if profil is None:
            raise Http404("Data profil organisasi belum tersedia.")
        return profil


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaPublicViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaPublicSerializer
    permission_classes = [AllowAny]
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.terbit()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()
        if waktu == "akan-datang":
            return Agenda.objects.filter(waktu_mulai__gte=sekarang).order_by("waktu_mulai")
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=sekarang).order_by("-waktu_mulai")
        return Agenda.objects.all().order_by("waktu_mulai")


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class PesanMasukCreateView(generics.CreateAPIView):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukCreateSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanMasukIPThrottle]


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all()
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaffPengurus]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class PesanMasukKelolaViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukKelolaSerializer
    permission_classes = [IsStaffPengurus]
    http_method_names = ["get", "patch", "head", "options"]
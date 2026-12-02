from rest_framework.permissions import BasePermission


class IsStaffPengurus(BasePermission):
    """Hanya mengizinkan pengguna terautentikasi dengan status staf (pengurus)."""

    message = "Akses ditolak. Endpoint ini khusus untuk staf pengurus."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
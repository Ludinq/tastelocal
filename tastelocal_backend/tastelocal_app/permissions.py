from rest_framework import permissions

class IsVendor(permissions.BasePermission):
    """
    Allows access only to users with account_type 'vendor'.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.account_type == 'vendor'
        )
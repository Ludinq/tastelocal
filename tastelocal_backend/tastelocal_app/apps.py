from django.apps import AppConfig


class TastelocalAppConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'tastelocal_app'

    def ready(self):
        import tastelocal_app.signals
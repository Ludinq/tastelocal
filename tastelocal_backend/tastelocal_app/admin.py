from django.contrib import admin
from .models import Cuisine, DietaryPreference, UserProfile, VendorProfile, BusinessHours, MenuItem, Region, Review, Booking

# Register your models here.
admin.site.register(Cuisine)
admin.site.register(DietaryPreference)
admin.site.register(UserProfile)
admin.site.register(VendorProfile)
admin.site.register(BusinessHours)
admin.site.register(MenuItem)
admin.site.register(Region)
admin.site.register(Review)
admin.site.register(Booking)
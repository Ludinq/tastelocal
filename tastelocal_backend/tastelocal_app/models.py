from django.db import models
from django.contrib.auth.models import User

class DietaryPreference(models.Model):
    diet_id = models.AutoField(primary_key=True)  
    diet_name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.diet_name

class Cuisine(models.Model):
    cuisine_id = models.AutoField(primary_key=True)  
    cuisine_name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.cuisine_name

class UserProfile(models.Model):
    account_choices = [
    ('Tourist', 'Tourist'),
    ('Vendor', 'Vendor'),]
    #future account types can be added here
     
    user = models.OneToOneField(User, on_delete=models.CASCADE) #firstname, lastname, username, email, ID, password
    phone_number = models.CharField(max_length=15, null=True, blank=True)
    nationality = models.CharField(max_length=50, null=True, blank=True) # check django countrypackage, current is placeholder
    account_type = models.CharField(max_length=20, choices=account_choices, default='Tourist')
    user_dietary_preferences = models.ManyToManyField(DietaryPreference, blank=True)
    user_cuisine_preferences = models.ManyToManyField(Cuisine, blank=True)

    def __str__(self):
        return self.user.username

class Region(models.Model):
    # from wikipedia central, east, north, north-east, west 
    region_id = models.AutoField(primary_key=True)  
    region_name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.region_name

class Days(models.IntegerChoices):
    MONDAY = 0, 'Monday'
    TUESDAY = 1, 'Tuesday'
    WEDNESDAY = 2, 'Wednesday'
    THURSDAY = 3, 'Thursday'
    FRIDAY = 4, 'Friday'
    SATURDAY = 5, 'Saturday'
    SUNDAY = 6, 'Sunday'

class VendorProfile(models.Model):
    
    vendor_id = models.AutoField(primary_key=True)    
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    vendor_name = models.CharField(max_length=100)
    vendor_description = models.TextField(null=True, blank=True)
    vendor_address = models.CharField(max_length=255)
    vendor_phone_number = models.CharField(max_length=15, null=True, blank=True)
    vendor_email = models.EmailField(null=True, blank=True)
    vendor_region = models.ForeignKey(Region, on_delete=models.SET_NULL, null=True, blank=True)
    vendor_heritage = models.BooleanField(default=False)
    vendor_booking_option = models.BooleanField(default=False)
    vendor_latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    vendor_longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    vendor_dietary_preferences = models.ManyToManyField(DietaryPreference, blank=True)
    vendor_cuisine_preferences = models.ManyToManyField(Cuisine, blank=True)
    vendor_image = models.ImageField(upload_to='vendor/', default='vendor/default.png')
    vendor_date_registered = models.DateTimeField(auto_now_add=True)

class BusinessHours(models.Model):
    """
    Holds the opening hours for a single day or a single shift for a vendor.
    """
    vendor = models.ForeignKey(
        VendorProfile, 
        on_delete=models.CASCADE, 
        related_name="hours" 
    )
    
    day_of_week = models.IntegerField(choices=Days.choices)    
    open_time = models.TimeField()
    close_time = models.TimeField()

    class Meta:
        # Ensures a vendor can't have the same day twice 
        # unique_together = ('vendor', 'day_of_week') 
        ordering = ['vendor', 'day_of_week', 'open_time']

    def __str__(self):
        return f"{self.vendor.name} - {self.get_day_of_week_display()}: {self.open_time} to {self.close_time}"

class MenuItem(models.Model):
    item_id = models.AutoField(primary_key=True)
    vendor = models.ForeignKey(VendorProfile, on_delete=models.CASCADE)
    item_name = models.CharField(max_length=100)
    item_price = models.DecimalField(max_digits=10, decimal_places=2)
    item_image = models.ImageField(upload_to='menu_items/', default='menu_items/default.png')

class Booking(models.Model):
    booking_status_choices = [
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Cancelled', 'Cancelled'),
    ]

    booking_id = models.AutoField(primary_key=True)
    vendor = models.ForeignKey(VendorProfile, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    booking_pax = models.PositiveIntegerField()
    booking_timeslot = models.DateTimeField()
    booking_date = models.DateField()
    booking_status = models.CharField(max_length=20, choices=booking_status_choices, default='Pending')
    booking_date_creation = models.DateTimeField(auto_now_add=True)

class Review(models.Model):
    review_id = models.AutoField(primary_key=True)
    vendor = models.ForeignKey(VendorProfile, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    rating = models.IntegerField()
    review_text = models.TextField(null=True, blank=True)
    review_date = models.DateTimeField(auto_now_add=True)

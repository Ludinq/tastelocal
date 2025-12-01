from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.models import User
from .models import DietaryPreference, Cuisine, UserProfile, Region, VendorProfile, BusinessHours, MenuItem, Booking, Review
import json
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode

class UserRegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User

        fields = ['username', 'password', 'first_name', 'last_name', 'email']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', '')
        )
        return user

class DietaryPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DietaryPreference
        fields = ['diet_id', 'diet_name']

class CuisineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cuisine
        fields = ['cuisine_id', 'cuisine_name']

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['phone_number', 'nationality', 'account_type', 'user_dietary_preferences', 'user_cuisine_preferences']

class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ['region_id', 'region_name']

class BusinessHoursSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessHours
        fields = ['day_of_week', 'open_time', 'close_time']

class VendorProfileSerializer(serializers.ModelSerializer):
    hours = BusinessHoursSerializer(many=True, read_only=True) #Read only, for viewing    
    hours_json = serializers.JSONField(write_only=True, required=False) # WRITE ONLY: This accepts JSON string from FormData for PATCH, wont affect the vendor register

    vendor_cuisine_preferences = serializers.PrimaryKeyRelatedField(
        many=True, read_only=False, queryset=Cuisine.objects.all()
    )
    vendor_dietary_preferences = serializers.PrimaryKeyRelatedField(
        many=True, read_only=False, queryset=DietaryPreference.objects.all()
    )
    vendor_image = serializers.ImageField(required=False)

    class Meta:
        model = VendorProfile
        fields = ['vendor_id', 'vendor_name', 'vendor_description', 'vendor_address', 'vendor_phone_number', 
                  'vendor_email', 'vendor_region', 'vendor_heritage', 'vendor_booking_option', 
                  'vendor_latitude', 'vendor_longitude', 'vendor_dietary_preferences', 'vendor_cuisine_preferences', 
                  'hours', 'hours_json', 'vendor_latitude', 'vendor_longitude',
                  'vendor_image']
        read_only_fields = ['vendor_date_registered']

    def update(self, instance, validated_data):
        # Extract hours_json for processing
        hours_data = validated_data.pop('hours_json', None) 

        # Update the other fields
        instance = super().update(instance, validated_data)
        
        if hours_data is not None:
            # Clear existing hours for this vendor
            instance.hours.all().delete()

            # hours_data is now a Python list (JSONField)
            new_hours = []
            for hour_item in hours_data:
                new_hours.append(BusinessHours(
                    vendor=instance,
                    day_of_week=hour_item['day_of_week'],
                    open_time=hour_item['open_time'],
                    close_time=hour_item['close_time']
                ))
            
            # Bulk create is faster than a loop of .save()
            BusinessHours.objects.bulk_create(new_hours)

        return instance

class VendorListSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='vendor_region.region_name', read_only=True)

    vendor_cuisine_preferences = CuisineSerializer(many=True, read_only=True)
    vendor_dietary_preferences = DietaryPreferenceSerializer(many=True, read_only=True)
    
    class Meta:
        
        model = VendorProfile
        fields = ['vendor_id', 'vendor_name', 'vendor_heritage', 'region_name', 'vendor_dietary_preferences', 'vendor_cuisine_preferences', 'vendor_image']


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ['item_id', 'vendor', 'item_name', 'item_price', 'item_image']
        read_only_fields = ('vendor',)

class BookingSerializer(serializers.ModelSerializer):
    vendor_id = serializers.IntegerField(source='vendor.vendor_id', read_only=True)
    vendor_name = serializers.CharField(source='vendor.vendor_name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Booking
        fields = ['booking_id', 'vendor_id', 'vendor_name', 'user', 'username', 'booking_date', 'booking_timeslot', 'booking_pax', 'booking_status', 'booking_date_creation']
        read_only_fields = [
            'user', 
            'booking_date',       
            'booking_status',     
            'booking_date_creation'
        ]

class ReviewSerializer(serializers.ModelSerializer):
    vendor_id = serializers.IntegerField(source='vendor.vendor_id', read_only=True)
    vendor_name = serializers.CharField(source='vendor.vendor_name', read_only=True)
    user = serializers.StringRelatedField(read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    review_date = serializers.DateTimeField(format="%Y-%m-%d", read_only=True)

    class Meta:
        model = Review
        fields = ['review_id', 'vendor_id', 'vendor_name','user', 'user_id', 'rating', 'review_text', 'review_date']
        read_only_fields = ['user']

class VendorDetailSerializer(serializers.ModelSerializer):
    vendor_region = RegionSerializer(read_only=True)
    vendor_cuisine_preferences = CuisineSerializer(many=True, read_only=True)
    vendor_dietary_preferences = DietaryPreferenceSerializer(many=True, read_only=True)
    vendor_hours = BusinessHoursSerializer(source='hours', many=True, read_only=True)
    
    class Meta:        
        model = VendorProfile
        fields = ['vendor_id', 'vendor_name','vendor_description', 'vendor_address', 'vendor_phone_number', 'vendor_region', 'vendor_email', 'vendor_booking_option', 'vendor_heritage', 'vendor_dietary_preferences', 'vendor_cuisine_preferences', 'vendor_image','vendor_hours','vendor_latitude',
            'vendor_longitude',]

# Custom JWT serializer for tourist/vendor differentiation
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        try:
            # By default, the OneToOne reverse name is the model name in lowercase: 'userprofile'
            profile = user.userprofile 
            
            # .lower() ensures "Vendor" becomes "vendor" to match your React frontend
            token['account_type'] = profile.account_type.lower()         
            
        except Exception:
            # Fallback if profile is missing
            token['account_type'] = 'tourist'

        return token
    
class UserProfileUpdateSerializer(serializers.ModelSerializer):    
    username = serializers.CharField(source='user.username', read_only=True) 
    email = serializers.EmailField(source='user.email')
    first_name = serializers.CharField(source='user.first_name')
    last_name = serializers.CharField(source='user.last_name')

    class Meta:
        model = UserProfile
        # Combine fields from both models
        fields = [
            'username', 'email', 'first_name', 'last_name', 
            'phone_number', 'nationality', 'user_dietary_preferences', 'user_cuisine_preferences'
        ]
    
    def update(self, instance, validated_data):
        
        user_data = validated_data.pop('user', {}) 
        
        user = instance.user
        user.email = user_data.get('email', user.email)
        user.first_name = user_data.get('first_name', user.first_name)
        user.last_name = user_data.get('last_name', user.last_name)
        user.save()
        # Update the UserProfile Model (Phone, Nationality, etc.) & Default
        return super().update(instance, validated_data)
    
class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        # Ensure user exists
        return value

class SetNewPasswordSerializer(serializers.Serializer):
    password = serializers.CharField(min_length=6, write_only=True)
    token = serializers.CharField(write_only=True)
    uidb64 = serializers.CharField(write_only=True)

    def validate(self, attrs):
        try:
            uid = force_str(urlsafe_base64_decode(attrs['uidb64']))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            raise serializers.ValidationError("Invalid UID")

        if not PasswordResetTokenGenerator().check_token(user, attrs['token']):
            raise serializers.ValidationError("The reset link is invalid or expired")

        attrs['user'] = user
        return attrs
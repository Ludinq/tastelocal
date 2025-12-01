from django.shortcuts import render
from django.contrib.auth.models import User
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Q, Avg
from django.shortcuts import get_object_or_404
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from django.core.mail import send_mail
from django.conf import settings
from rest_framework.views import APIView
from django.contrib.auth import update_session_auth_hash
from rest_framework.permissions import AllowAny

from .models import VendorProfile, Cuisine, DietaryPreference, Region, Review, Booking, MenuItem, UserProfile
from .serializers import UserRegisterSerializer, VendorListSerializer, CuisineSerializer, DietaryPreferenceSerializer, RegionSerializer, VendorProfileSerializer, ReviewSerializer, BookingSerializer, VendorDetailSerializer, MenuItemSerializer, CustomTokenObtainPairSerializer, UserProfileUpdateSerializer, PasswordResetRequestSerializer, SetNewPasswordSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def UserDataAPIView(request):
    user = request.user
    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def UserRegisterAPIView(request):
    serializer = UserRegisterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save() 
        
        return Response(
            {"message": "User created successfully"}, 
            status=status.HTTP_201_CREATED
        )
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([AllowAny])
def AllVendorsAPIView(request):
    context = {'request': request}

    vendors = VendorProfile.objects.defer('vendor_description', 'user','vendor_address','vendor_phone_number','vendor_email','vendor_latitude', 'vendor_longitude','vendor_date_registered')\
        .select_related('vendor_region')\
        .prefetch_related('vendor_cuisine_preferences', 'vendor_dietary_preferences')\
        .order_by('vendor_name')
    
    # Search logic
    search_query = request.GET.get('search', None)
    if search_query:
        vendors = vendors.filter(vendor_name__icontains=search_query)

    # Filter by Cuisine ID
    cuisine_id = request.GET.get('cuisine_id', None)
    if cuisine_id:
        # Assuming Cuisine model uses 'cuisine_id' based on your pattern
        vendors = vendors.filter(vendor_cuisine_preferences__cuisine_id=cuisine_id)

    # Filter by dietary preference ID
    diet_id = request.GET.get('diet_id', None)
    if diet_id:
        vendors = vendors.filter(vendor_dietary_preferences__diet_id=diet_id)

    # Filter by Region ID
    region_id = request.GET.get('region_id', None)
    if region_id:
        vendors = vendors.filter(vendor_region__region_id=region_id)

    # Filter by Heritage Status (Boolean)
    is_heritage = request.GET.get('heritage', None)
    if is_heritage and is_heritage.lower() == 'true':
        vendors = vendors.filter(vendor_heritage=True)

    # Apply distinct() to remove duplicates if M2M filtering caused them
    vendors = vendors.distinct()

    serializer = VendorListSerializer(vendors, many=True, context=context)

    return Response({"AllVendors": serializer.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def FilterOptionsAPIView(request):
    cuisines = Cuisine.objects.all().order_by('cuisine_name')
    diets = DietaryPreference.objects.all().order_by('diet_name')
    regions = Region.objects.all().order_by('region_name')

    return Response({
        "cuisines": CuisineSerializer(cuisines, many=True).data,
        "diets": DietaryPreferenceSerializer(diets, many=True).data,
        "regions": RegionSerializer(regions, many=True).data
    }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def VendorDetailAPIView(request, vendor_id):
    context = {'request': request}

    vendor = get_object_or_404(VendorProfile.objects.defer('user', 'vendor_latitude', 'vendor_longitude','vendor_date_registered'), vendor_id=vendor_id)
    vendor_detail_serializer = VendorDetailSerializer(vendor, context=context)

    return Response({"VendorDetail": vendor_detail_serializer.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def VendorReviewAPIView(request, vendor_id):

    # get all the reviews for a specific vendor
    vendor_reviews = Review.objects.filter(vendor_id=vendor_id)

    # compute average rating
    avg_rating = vendor_reviews.aggregate(avg=Avg('rating'))['avg']
    if avg_rating is None:
        avg_rating = 0
    else:
        avg_rating = round(avg_rating, 2)

    # serialize reviews if you want to see them in the prompt
    vendor_reviews_serializer = ReviewSerializer(vendor_reviews, many=True)

    return Response({
        "VendorReviews": vendor_reviews_serializer.data,
        'average_rating': avg_rating,
    }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def VendorMenuAPIView(request, vendor_id):
    context = {'request': request}
    menuitem = (MenuItem.objects.filter(vendor_id=vendor_id))
    menuitem_serializer = MenuItemSerializer(menuitem, many=True, context=context)

    return Response({"MenuItem": menuitem_serializer.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def VendorRegisterAPIView(request):
    vendor_register_serializer = VendorProfileSerializer(data=request.data)

    if vendor_register_serializer.is_valid():
        vendor_register_serializer.save(user=request.user)

        try:
            user_profile = request.user.userprofile
            user_profile.account_type = 'Vendor' # Or 'vendor', match your choices
            user_profile.save()
        except Exception as e:
            print(f"Error updating profile: {e}") 
        
        return Response(
            {"message": "Vendor registered successfully"}, 
            status=status.HTTP_201_CREATED
        )
    
    return Response(vendor_register_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# Custom JWT view for tourist/vendor differentiation
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

@api_view(['GET','PATCH'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def VendorUpdateAPIView(request):
    context = {'request': request}
    try:
         vendor_instance = VendorProfile.objects.get(user=request.user)
    except VendorProfile.DoesNotExist:
        return Response({"error": "Vendor profile not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        vendor_get_serializer = VendorProfileSerializer(vendor_instance, context=context)
        return Response(vendor_get_serializer.data, status=status.HTTP_200_OK)

    # partial=True' allows updating just some fields
    elif request.method == 'PATCH':
        print("Received Data:", request.data)

        vendor_update_serializer = VendorProfileSerializer(
        instance=vendor_instance, 
        data=request.data, 
        partial=True
    )

        if vendor_update_serializer.is_valid():
            vendor_update_serializer.save() 

            return Response(
                {"message": "Vendor updated successfully"}, 
                status=status.HTTP_200_OK
            )

        return Response(vendor_update_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated]) 
def VendorIDforMenuAPIView(request):

    vendor = get_object_or_404(VendorProfile, user=request.user) 

    menu_items = MenuItem.objects.filter(vendor=vendor)
    
    serializer = MenuItemSerializer(menu_items, many=True, context={'request': request})
    return Response({"MenuItem": serializer.data})

@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated]) 
def VendorMenuUpdateAPIView(request, item_id):
    vendor = get_object_or_404(VendorProfile, user=request.user)
    item = get_object_or_404(MenuItem, item_id=item_id, vendor=vendor)
    
    if request.method == 'PATCH':
        
        patch_MenuItem_serializer = MenuItemSerializer(item, data=request.data, partial=True) 
        if patch_MenuItem_serializer.is_valid():
            patch_MenuItem_serializer.save()
            return Response(patch_MenuItem_serializer.data, status=status.HTTP_200_OK)
        return Response(patch_MenuItem_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
   
    elif request.method == 'DELETE':
        item.delete()
        return Response({"message": "Item deleted"}, status=status.HTTP_204_NO_CONTENT)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def VendorMenuCreateAPIView(request):
    context = {'request': request}
    try:
        vendor = VendorProfile.objects.get(user=request.user)
    except VendorProfile.DoesNotExist:
        return Response({"error": "Vendor profile not found."}, status=status.HTTP_404_NOT_FOUND)
    
    additem_serializer = MenuItemSerializer(data=request.data, context=context)
    
    if additem_serializer.is_valid():
        additem_serializer.save(vendor=vendor) 
        return Response(additem_serializer.data, status=status.HTTP_201_CREATED)
    
    return Response(additem_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ReviewCreateAPIView(request, vendor_id):
    vendor = get_object_or_404(VendorProfile, vendor_id=vendor_id)
    # prevents self review from vendor
    if request.user == vendor.user:
        return Response({"detail": "You cannot review your own business."}, status=status.HTTP_403_FORBIDDEN)
    # prevents duplicate reviews
    if Review.objects.filter(vendor=vendor, user=request.user).exists():
        return Response({"detail": "You have already reviewed this vendor."}, status=status.HTTP_400_BAD_REQUEST)

    review_serializer = ReviewSerializer(data=request.data)
    
    if review_serializer.is_valid():
        
        review_serializer.save(user=request.user, vendor=vendor)
        return Response(review_serializer.data, status=status.HTTP_201_CREATED)
    
    return Response(review_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def ReviewUpdateAPIView(request, review_id):

    review = get_object_or_404(Review, review_id=review_id)

    if review.user != request.user:
        return Response({"detail": "You do not have permission to edit this review."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PATCH':
        patch_review_serializer = ReviewSerializer(review, data=request.data, partial=True)
        if patch_review_serializer.is_valid():
            patch_review_serializer.save()
            return Response(patch_review_serializer.data, status=status.HTTP_200_OK)
        return Response(patch_review_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        review.delete()
        return Response({"detail": "Review deleted successfully."}, status=status.HTTP_204_NO_CONTENT)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def BookingCreateAPIView(request, vendor_id):
    vendor = get_object_or_404(VendorProfile, vendor_id=vendor_id)

    booking_serializer = BookingSerializer(data=request.data)
    if booking_serializer.is_valid():
        
        timeslot = booking_serializer.validated_data['booking_timeslot']
        
        booking_serializer.save(
            user=request.user, 
            vendor=vendor,
            booking_date=timeslot.date()
        )
        return Response(booking_serializer.data, status=status.HTTP_201_CREATED)
    return Response(booking_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def BookingListAPIView(request):    
    vendor = get_object_or_404(VendorProfile, user=request.user)
        
    bookings = Booking.objects.filter(vendor=vendor).order_by('-booking_date_creation')
    
    booking_list_serializer = BookingSerializer(bookings, many=True)
    return Response(booking_list_serializer.data)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def BookingStatusAPIView(request, booking_id):
    booking = get_object_or_404(Booking, pk=booking_id)
        
    if booking.vendor.user != request.user:
        return Response({"detail": "Not authorized"}, status=status.HTTP_403_FORBIDDEN)

    new_status = request.data.get('booking_status')
    if new_status not in ['Pending', 'Confirmed', 'Cancelled']:
        return Response({"detail": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)

    booking.booking_status = new_status
    booking.save()
    
    return Response({"message": "Status updated", "status": new_status})

@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def UserProfileUpdateAPIView(request):
    profile = get_object_or_404(UserProfile, user=request.user)

    if request.method == 'GET':
        user_serializer = UserProfileUpdateSerializer(profile)
        return Response(user_serializer.data)

    elif request.method == 'PATCH':
        user_serializer = UserProfileUpdateSerializer(profile, data=request.data, partial=True)
        if user_serializer.is_valid():
            user_serializer.save()
            return Response(user_serializer.data)
        return Response(user_serializer.errors, status=400)

class RequestPasswordResetEmailAPIView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            if User.objects.filter(email=email).exists():
                user = User.objects.get(email=email)
                uidb64 = urlsafe_base64_encode(force_bytes(user.pk))
                token = PasswordResetTokenGenerator().make_token(user)
                
                # Link points to REACT frontend, not Django
                current_site = 'http://localhost:3000' 
                relative_link = f'/password-reset/{uidb64}/{token}/'
                absurl = current_site + relative_link
                
                email_body = f'Hi, \n Use link below to reset your password \n{absurl}'
                data = {'email_body': email_body, 'to_email': user.email, 'email_subject': 'Reset your Password'}
                
                send_mail(
                    data['email_subject'],
                    data['email_body'],
                    settings.EMAIL_HOST_USER,
                    [data['to_email']],
                    fail_silently=False,
                )
            
            # Always return 200 regardless of email existence to prevent email scraping
            return Response({'success': 'We have sent you a link to reset your password'}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class SetNewPasswordAPIView(APIView):
    permission_classes = [AllowAny]
    def patch(self, request):
        serializer = SetNewPasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            password = serializer.validated_data['password']
            user.set_password(password)
            user.save()
            return Response({'success': True, 'message': 'Password reset success'}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST) 

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ChangePasswordAPIView(request):
    user = request.user
    old_password = request.data.get("old_password")
    new_password = request.data.get("new_password")

    if not user.check_password(old_password):
        return Response({"error": "Old password is wrong"}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()
    
    # Keeps the user logged in after password change
    update_session_auth_hash(request, user) 
    
    return Response({"message": "Password updated successfully"}, status=status.HTTP_200_OK)   

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def UserBookingListAPIView(request):
    bookings = Booking.objects.filter(user=request.user).order_by('-booking_date_creation')    
 
    serializer = BookingSerializer(bookings, many=True)
    return Response(serializer.data)
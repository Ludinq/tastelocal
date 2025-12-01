from django.urls import path
from . import views  

urlpatterns = [
    path('user/', views.UserDataAPIView),
    path('signup/', views.UserRegisterAPIView, name='signup'),
    path('allvendors/', views.AllVendorsAPIView, name='allvendors'),
    path('filters/', views.FilterOptionsAPIView, name='filteroptions'),
    path('vendor/<int:vendor_id>/', views.VendorDetailAPIView, name='vendordetail'),
    path('review/<int:vendor_id>/', views.VendorReviewAPIView, name='vendorreview'),
    path('menu/<int:vendor_id>/', views.VendorMenuAPIView, name='vendormenu'),
    path('vendor/signup/', views.VendorRegisterAPIView, name='vendorsignup'),
    path('vendor/update/', views.VendorUpdateAPIView, name='vendorupdate'),
    path('menu/me/', views.VendorIDforMenuAPIView, name='vendorIDforMenu'),
    path('menu/update/<int:item_id>/', views.VendorMenuUpdateAPIView, name='vendormenuupdate'),
    path('menu/create/', views.VendorMenuCreateAPIView, name='vendormenucreate'),
    path('review/create/<int:vendor_id>/', views.ReviewCreateAPIView, name='vendorreviewcreate'),
    path('review/update/<int:review_id>/', views.ReviewUpdateAPIView, name='vendorreviewupdate'),
    path('booking/create/<int:vendor_id>/', views.BookingCreateAPIView, name='bookingcreate'),
    path('vendor/bookings/', views.BookingListAPIView, name='vendorbookings'),
    path('booking/status/<int:booking_id>/', views.BookingStatusAPIView, name='bookingstatus'),
    path('profile/update/', views.UserProfileUpdateAPIView, name="userprofileupdate"),
    path('request-reset-email/', views.RequestPasswordResetEmailAPIView.as_view(), name="request-reset-email"),
    path('password-reset-complete/', views.SetNewPasswordAPIView.as_view(), name="password-reset-complete"),
    path('profile/changepassword/', views.ChangePasswordAPIView, name="changepassword"),
    path('booking/user/', views.UserBookingListAPIView, name='userbookinglist'),
] 

# reminder no api/ prefix here because it's already included in the frontend

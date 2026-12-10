from django.urls import path
from .views import FoodDonationListCreateView, FoodDonationDetailView

urlpatterns = [
    path("donations/", FoodDonationListCreateView.as_view(), name="donation-list-create"),
    path("donations/<int:pk>/", FoodDonationDetailView.as_view(), name="donation-detail"),
]

from django.contrib import admin
from .models import FoodDonation


@admin.register(FoodDonation)
class FoodDonationAdmin(admin.ModelAdmin):
    list_display = ("id", "food_name", "quantity", "status", "expiry_date", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("food_name", "pickup_location")

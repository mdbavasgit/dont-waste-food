from django.utils import timezone
from rest_framework import serializers
from .models import FoodDonation


class FoodDonationSerializer(serializers.ModelSerializer):
    is_expired = serializers.ReadOnlyField()

    class Meta:
        model = FoodDonation
        fields = [
            "id",
            "food_name",
            "quantity",
            "pickup_location",
            "expiry_date",
            "status",
            "created_at",
            "is_expired",
        ]
        read_only_fields = ["id", "created_at", "is_expired"]

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value

    def validate_expiry_date(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("Expiry date must be in the future.")
        return value

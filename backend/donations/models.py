from django.db import models
from django.utils import timezone


class FoodDonation(models.Model):
    STATUS_CHOICES = [
        ("available", "Available"),
        ("reserved", "Reserved"),
        ("picked_up", "Picked up"),
        ("completed", "Completed"),
    ]

    food_name = models.CharField(max_length=200)
    quantity = models.PositiveIntegerField()
    pickup_location = models.TextField()
    expiry_date = models.DateTimeField()
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="available",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.food_name} ({self.quantity})"

    @property
    def is_expired(self):
        return self.expiry_date <= timezone.now()

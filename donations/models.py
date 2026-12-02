from django.db import models


class FoodDonation(models.Model):
    food_name = models.CharField(max_length=200)
    quantity = models.PositiveIntegerField()
    pickup_location = models.TextField()
    expiry_date = models.DateTimeField()
    status = models.CharField(max_length=20, default='available')

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.food_name
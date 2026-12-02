from rest_framework import generics
from .models import FoodDonation
from .serializers import FoodDonationSerializer


class FoodDonationListCreateView(generics.ListCreateAPIView):
    queryset = FoodDonation.objects.all().order_by('-id')
    serializer_class = FoodDonationSerializer


class FoodDonationDetailView(generics.RetrieveUpdateAPIView):
    queryset = FoodDonation.objects.all()
    serializer_class = FoodDonationSerializer
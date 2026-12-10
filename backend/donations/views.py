from rest_framework import generics
from rest_framework.permissions import AllowAny
from .models import FoodDonation
from .serializers import FoodDonationSerializer


class FoodDonationListCreateView(generics.ListCreateAPIView):
    serializer_class = FoodDonationSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = FoodDonation.objects.all()
        status_value = self.request.query_params.get("status")
        if status_value:
            queryset = queryset.filter(status=status_value)
        return queryset


class FoodDonationDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = FoodDonation.objects.all()
    serializer_class = FoodDonationSerializer
    permission_classes = [AllowAny]

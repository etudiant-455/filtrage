from django.contrib import admin
from django.urls import path
# On remplace BlockIP par BlockAction pour correspondre à ton nouveau views.py
from manager.views import TestConnection, ListClients, BlockAction 

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/test/', TestConnection.as_view()),
    path('api/clients/', ListClients.as_view()),
    # L'URL utilisée par React doit pointer vers la nouvelle classe
    path('api/block/', BlockAction.as_view()), 
]
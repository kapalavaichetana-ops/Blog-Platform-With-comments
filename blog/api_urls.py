from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .api_views import (
    RegisterAPIView,
    LoginAPIView,
    LogoutAPIView,
    CurrentUserAPIView,
    PostViewSet,
    CommentViewSet
)


router = DefaultRouter()

router.register(
    'posts',
    PostViewSet,
    basename='posts'
)

router.register(
    'comments',
    CommentViewSet,
    basename='comments'
)


urlpatterns = [

    path(
        '',
        include(router.urls)
    ),

    path(
        'auth/register/',
        RegisterAPIView.as_view(),
        name='api-register'
    ),

    path(
        'auth/login/',
        LoginAPIView.as_view(),
        name='api-login'
    ),

    path(
        'auth/logout/',
        LogoutAPIView.as_view(),
        name='api-logout'
    ),

    path(
        'auth/me/',
        CurrentUserAPIView.as_view(),
        name='api-me'
    ),
]
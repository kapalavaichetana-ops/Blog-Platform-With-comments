from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    home_page,
    register_page,
    login_page,
    create_post_page,
    post_form_page,
    post_detail_page,

    RegisterAPIView,
    LoginAPIView,
    LogoutAPIView,
    CurrentUserAPIView,

    PostViewSet,
    CommentViewSet,
)


router = DefaultRouter()

router.register(
    r'posts',
    PostViewSet,
    basename='post'
)

router.register(
    r'comments',
    CommentViewSet,
    basename='comment'
)


urlpatterns = [

    # ==============================
    # HTML PAGES
    # ==============================

    path(
        '',
        home_page,
        name='home'
    ),

    path(
        'register/',
        register_page,
        name='register'
    ),

    path(
        'login/',
        login_page,
        name='login'
    ),

    path(
        'create-post/',
        create_post_page,
        name='create_post'
    ),

    path(
        'post-form/',
        post_form_page,
        name='post_form'
    ),

    path(
        'post-form/<int:post_id>/',
        post_form_page,
        name='post_form_edit'
    ),

    path(
        'post/<int:post_id>/',
        post_detail_page,
        name='post_detail'
    ),


    # ==============================
    # AUTH APIs
    # ==============================

    path(
        'api/register/',
        RegisterAPIView.as_view(),
        name='register_api'
    ),

    path(
        'api/login/',
        LoginAPIView.as_view(),
        name='login_api'
    ),

    path(
        'api/logout/',
        LogoutAPIView.as_view(),
        name='logout_api'
    ),

    path(
        'api/me/',
        CurrentUserAPIView.as_view(),
        name='current_user_api'
    ),


    # ==============================
    # REST APIs
    # ==============================

    path(
        'api/',
        include(router.urls)
    ),
]
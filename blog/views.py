from django.shortcuts import render

from django.contrib.auth import authenticate
from django.contrib.auth.models import User

from rest_framework import status, viewsets

from rest_framework.authtoken.models import Token

from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAuthenticatedOrReadOnly
)

from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Post, Comment

from .serializers import (
    PostSerializer,
    CommentSerializer
)


# ============================================================
# NORMAL HTML PAGES
# ============================================================

def home_page(request):
    return render(
        request,
        'blog/home.html'
    )


def register_page(request):
    return render(
        request,
        'blog/register.html'
    )


def login_page(request):
    return render(
        request,
        'blog/login.html'
    )


def create_post_page(request):
    return render(
        request,
        'blog/create_post.html'
    )


def post_form_page(request, post_id=None):
    return render(
        request,
        'blog/post_form.html',
        {
            'post_id': post_id
        }
    )


def post_detail_page(request, post_id):
    return render(
        request,
        'blog/post_detail.html',
        {
            'post_id': post_id
        }
    )


# ============================================================
# REGISTER API
# POST /api/register/
# ============================================================

class RegisterAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')

        if username:
            username = username.strip()

        if email:
            email = email.strip()

        if not username or not password:

            return Response(
                {
                    'error':
                    'Username and password are required.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(
            username=username
        ).exists():

            return Response(
                {
                    'error':
                    'Username already exists.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if email and User.objects.filter(
            email=email
        ).exists():

            return Response(
                {
                    'error':
                    'Email already exists.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password
        )

        token, created = Token.objects.get_or_create(
            user=user
        )

        return Response(
            {
                'message':
                'Registration successful.',

                'token':
                token.key,

                'user': {
                    'id':
                    user.id,

                    'username':
                    user.username,

                    'email':
                    user.email
                }
            },
            status=status.HTTP_201_CREATED
        )


# ============================================================
# LOGIN API
# POST /api/login/
# ============================================================

class LoginAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:

            return Response(
                {
                    'error':
                    'Username and password are required.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            username=username,
            password=password
        )

        if user is None:

            return Response(
                {
                    'error':
                    'Invalid username or password.'
                },
                status=status.HTTP_401_UNAUTHORIZED
            )

        token, created = Token.objects.get_or_create(
            user=user
        )

        return Response(
            {
                'message':
                'Login successful.',

                'token':
                token.key,

                'user': {
                    'id':
                    user.id,

                    'username':
                    user.username,

                    'email':
                    user.email
                }
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# LOGOUT API
# POST /api/logout/
# ============================================================

class LogoutAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        if request.auth:
            request.auth.delete()

        return Response(
            {
                'message':
                'Logout successful.'
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# CURRENT USER API
# GET /api/me/
# ============================================================

class CurrentUserAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        return Response(
            {
                'id':
                request.user.id,

                'username':
                request.user.username,

                'email':
                request.user.email
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# POSTS API
# ============================================================

class PostViewSet(viewsets.ModelViewSet):

    queryset = Post.objects.select_related(
        'author'
    ).prefetch_related(
        'comments__author'
    )

    serializer_class = PostSerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly
    ]

    def perform_create(self, serializer):

        serializer.save(
            author=self.request.user
        )

    def update(
        self,
        request,
        *args,
        **kwargs
    ):

        post = self.get_object()

        if post.author != request.user:

            return Response(
                {
                    'error':
                    'You can edit only your own posts.'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        return super().update(
            request,
            *args,
            **kwargs
        )

    def partial_update(
        self,
        request,
        *args,
        **kwargs
    ):

        post = self.get_object()

        if post.author != request.user:

            return Response(
                {
                    'error':
                    'You can edit only your own posts.'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        return super().partial_update(
            request,
            *args,
            **kwargs
        )

    def destroy(
        self,
        request,
        *args,
        **kwargs
    ):

        post = self.get_object()

        if post.author != request.user:

            return Response(
                {
                    'error':
                    'You can delete only your own posts.'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        post.delete()

        return Response(
            {
                'message':
                'Post deleted successfully.'
            },
            status=status.HTTP_204_NO_CONTENT
        )


# ============================================================
# COMMENTS API
# ============================================================

class CommentViewSet(viewsets.ModelViewSet):

    queryset = Comment.objects.select_related(
        'author',
        'post'
    )

    serializer_class = CommentSerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly
    ]

    def perform_create(self, serializer):

        serializer.save(
            author=self.request.user
        )

    def destroy(
        self,
        request,
        *args,
        **kwargs
    ):

        comment = self.get_object()

        if comment.author != request.user:

            return Response(
                {
                    'error':
                    'You can delete only your own comments.'
                },
                status=status.HTTP_403_FORBIDDEN
            )

        comment.delete()

        return Response(
            {
                'message':
                'Comment deleted successfully.'
            },
            status=status.HTTP_204_NO_CONTENT
        )
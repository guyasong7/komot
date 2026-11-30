from django.urls import path
from .views import (
    ReferenceMaterialListCreateView, ReferenceMaterialDetailView,
    ReferenceProjectListCreateView, ReferenceProjectDetailView,
    DownloadMaterialView, DownloadProjectView,
    BookmarkToggleView, ResourceCategoryListView,
)

urlpatterns = [
    path("materials/", ReferenceMaterialListCreateView.as_view(), name="material-list"),
    path("materials/<uuid:pk>/", ReferenceMaterialDetailView.as_view(), name="material-detail"),
    path("materials/<uuid:pk>/download/", DownloadMaterialView.as_view(), name="material-download"),
    path("projects/", ReferenceProjectListCreateView.as_view(), name="project-list"),
    path("projects/<uuid:pk>/", ReferenceProjectDetailView.as_view(), name="project-detail"),
    path("projects/<uuid:pk>/download/", DownloadProjectView.as_view(), name="project-download"),
    path("bookmarks/", BookmarkToggleView.as_view(), name="bookmark-toggle"),
    path("categories/", ResourceCategoryListView.as_view(), name="resource-categories"),
]

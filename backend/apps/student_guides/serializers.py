from rest_framework import serializers
from .models import GuideCategory, StudentGuide, GuideStep, GuideAttachment


class GuideStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuideStep
        fields = ["id", "order", "title", "content", "screenshot_file_name"]


class GuideAttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuideAttachment
        fields = ["id", "title", "file_name", "file_size"]


class GuideCategorySerializer(serializers.ModelSerializer):
    guide_count = serializers.SerializerMethodField()

    class Meta:
        model = GuideCategory
        fields = ["id", "name", "slug", "description", "icon", "order", "guide_count"]

    def get_guide_count(self, obj):
        return obj.guides.filter(status="published").count()


class StudentGuideListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)
    category_slug = serializers.CharField(source="category.slug", read_only=True, default=None)

    class Meta:
        model = StudentGuide
        fields = ["id", "title", "slug", "short_description", "category_id", "category_name", "category_slug", "helpful_count", "updated_at"]


class StudentGuideDetailSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)
    steps = GuideStepSerializer(many=True, read_only=True)
    attachments = GuideAttachmentSerializer(many=True, read_only=True)

    class Meta:
        model = StudentGuide
        fields = ["id", "title", "slug", "short_description", "status", "category_id", "category_name", "steps", "attachments", "helpful_count", "created_at", "updated_at"]


class StudentGuideWriteSerializer(serializers.ModelSerializer):
    steps = GuideStepSerializer(many=True, required=False)

    class Meta:
        model = StudentGuide
        fields = ["id", "title", "slug", "short_description", "status", "category_id", "steps"]

    def create(self, validated_data):
        steps_data = validated_data.pop("steps", [])
        guide = StudentGuide.objects.create(**validated_data)
        for step in steps_data:
            GuideStep.objects.create(guide=guide, **step)
        return guide

    def update(self, instance, validated_data):
        steps_data = validated_data.pop("steps", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if steps_data is not None:
            instance.steps.all().delete()
            for step in steps_data:
                GuideStep.objects.create(guide=instance, **step)
        return instance

"""
Management command: seed_cuib_data
Seeds CUIB schools, qualifications and academic levels from official data.
Run once after initial migrate: python manage.py seed_cuib_data
"""
from django.core.management.base import BaseCommand
from apps.schools.models import School, Department, Qualification, AcademicLevel
from apps.courses.models import AcademicYear, Semester
from apps.question_bank.models import ExaminationType


SCHOOLS = [
    {"name": "School of Agriculture and Natural Resources", "short_name": "SANR"},
    {"name": "School of Business", "short_name": "SOB"},
    {"name": "School of Engineering", "short_name": "SOE"},
    {"name": "School of Information Technology", "short_name": "SOIT"},
    {"name": "School of Health Sciences", "short_name": "SOHS"},
    {"name": "School of Arts and Education", "short_name": "SOAE"},
    {"name": "School of Journalism and Communication", "short_name": "SOJC"},
    {"name": "School of Law", "short_name": "SOL"},
]

QUALIFICATIONS = [
    {"name": "HND", "short_name": "HND", "order": 1},
    {"name": "BSc", "short_name": "BSc", "order": 2},
    {"name": "BTech", "short_name": "BTech", "order": 3},
    {"name": "Top-Up", "short_name": "Top-Up", "order": 4},
    {"name": "MSc", "short_name": "MSc", "order": 5},
    {"name": "MBA", "short_name": "MBA", "order": 6},
    {"name": "LLB", "short_name": "LLB", "order": 7},
]

LEVELS = {
    "HND": [
        {"name": "HND 1", "order": 1},
        {"name": "HND 2", "order": 2},
    ],
    "BSc": [
        {"name": "Level 100", "order": 1},
        {"name": "Level 200", "order": 2},
        {"name": "Level 300", "order": 3},
        {"name": "Level 400", "order": 4},
    ],
    "BTech": [
        {"name": "Year 1", "order": 1},
        {"name": "Year 2", "order": 2},
        {"name": "Year 3", "order": 3},
    ],
    "Top-Up": [
        {"name": "Year 1", "order": 1},
    ],
    "MSc": [
        {"name": "Year 1", "order": 1},
        {"name": "Year 2", "order": 2},
    ],
    "MBA": [
        {"name": "Year 1", "order": 1},
        {"name": "Year 2", "order": 2},
    ],
    "LLB": [
        {"name": "Year 1", "order": 1},
        {"name": "Year 2", "order": 2},
        {"name": "Year 3", "order": 3},
        {"name": "Year 4", "order": 4},
    ],
}

ACADEMIC_YEARS = [
    "2019/2020", "2020/2021", "2021/2022", "2022/2023", "2023/2024", "2024/2025",
]

SEMESTERS = [
    {"name": "First Semester", "short_name": "SEM 1", "order": 1},
    {"name": "Second Semester", "short_name": "SEM 2", "order": 2},
    {"name": "Third Semester", "short_name": "SEM 3", "order": 3},
]

EXAM_TYPES = [
    "Normal Examination",
    "Resit Examination",
    "Special Examination",
    "Supplementary Examination",
]


class Command(BaseCommand):
    help = "Seed CUIB schools, qualifications, academic levels, years, and exam types"

    def handle(self, *args, **options):
        self.stdout.write("Seeding CUIB data...")

        # Schools
        for i, data in enumerate(SCHOOLS):
            school, created = School.objects.get_or_create(
                name=data["name"],
                defaults={"short_name": data["short_name"], "order": i + 1},
            )
            if created:
                self.stdout.write(f"  ✓ School: {school.name}")

        # Qualifications + Levels
        for data in QUALIFICATIONS:
            qual, created = Qualification.objects.get_or_create(
                name=data["name"],
                defaults={"short_name": data["short_name"], "order": data["order"]},
            )
            if created:
                self.stdout.write(f"  ✓ Qualification: {qual.name}")

            for level_data in LEVELS.get(data["name"], []):
                level, lc = AcademicLevel.objects.get_or_create(
                    qualification=qual,
                    name=level_data["name"],
                    defaults={"order": level_data["order"]},
                )
                if lc:
                    self.stdout.write(f"    ✓ Level: {level.name}")

        # Academic years
        for year_name in ACADEMIC_YEARS:
            ay, created = AcademicYear.objects.get_or_create(name=year_name)
            if year_name == "2024/2025":
                ay.is_current = True
                ay.save(update_fields=["is_current"])
            if created:
                self.stdout.write(f"  ✓ Academic year: {year_name}")

        # Semesters
        for data in SEMESTERS:
            sem, created = Semester.objects.get_or_create(
                name=data["name"],
                defaults={"short_name": data["short_name"], "order": data["order"]},
            )
            if created:
                self.stdout.write(f"  ✓ Semester: {sem.name}")

        # Exam types
        for name in EXAM_TYPES:
            et, created = ExaminationType.objects.get_or_create(name=name)
            if created:
                self.stdout.write(f"  ✓ Exam type: {et.name}")

        self.stdout.write(self.style.SUCCESS("\nSeed complete."))

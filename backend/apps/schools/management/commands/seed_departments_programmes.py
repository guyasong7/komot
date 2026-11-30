"""
Management command: seed_departments_programmes
Seeds complete CUIB academic structure with departments and programmes
Run after seed_cuib_data: python manage.py seed_departments_programmes
"""
from django.core.management.base import BaseCommand
from apps.schools.models import School, Department, Programme, Qualification, ProgrammeQualification


# Complete CUIB academic structure from official data
STRUCTURE = {
    "School of Business": {
        "departments": [
            {
                "name": "Department of Accountancy",
                "short_name": "ACCT",
                "programmes": [
                    {"name": "Accountancy", "qualifications": ["HND", "BTech", "BSc", "MSc"]},
                ],
            },
            {
                "name": "Department of Banking and Finance",
                "short_name": "BF",
                "programmes": [
                    {"name": "Banking and Finance", "qualifications": ["BSc", "MSc"]},
                ],
            },
            {
                "name": "Department of Human Resource Management",
                "short_name": "HRM",
                "programmes": [
                    {"name": "Human Resource Management and Employment Relations", "qualifications": ["HND", "BTech", "BSc", "MSc"]},
                ],
            },
            {
                "name": "Department of Logistics and Transport Management",
                "short_name": "LTM",
                "programmes": [
                    {"name": "Logistics and Transport Management", "qualifications": ["HND", "BTech"]},
                ],
            },
            {
                "name": "Department of Management",
                "short_name": "MGMT",
                "programmes": [
                    {"name": "Management", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Marketing",
                "short_name": "MKT",
                "programmes": [
                    {"name": "Marketing", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Insurance and Risk Management",
                "short_name": "IRM",
                "programmes": [
                    {"name": "Insurance and Risk Management", "qualifications": ["BSc"]},
                ],
            },
        ],
    },
    "School of Agriculture and Natural Resources": {
        "departments": [
            {
                "name": "Department of Integrated Agriculture",
                "short_name": "IA",
                "programmes": [
                    {"name": "Integrated Agriculture", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Food Technology",
                "short_name": "FT",
                "programmes": [
                    {"name": "Food Technology", "qualifications": ["HND", "BTech"]},
                    {"name": "Nutrition and Food Quality", "qualifications": ["MSc"]},
                ],
            },
            {
                "name": "Department of Agro-Pastoral Studies",
                "short_name": "APS",
                "programmes": [
                    {"name": "Agro-Pastoral Advisers", "qualifications": ["HND"]},
                ],
            },
            {
                "name": "Department of Organic Agriculture",
                "short_name": "OA",
                "programmes": [
                    {"name": "Organic Crop Production", "qualifications": ["MSc"]},
                    {"name": "Organic Livestock Husbandry & Breeding", "qualifications": ["MSc"]},
                ],
            },
            {
                "name": "Department of Sustainable Agriculture",
                "short_name": "SA",
                "programmes": [
                    {"name": "Sustainable Agriculture & Development", "qualifications": ["MSc"]},
                ],
            },
        ],
    },
    "School of Engineering": {
        "departments": [
            {
                "name": "Department of Civil and Environmental Engineering",
                "short_name": "CEE",
                "programmes": [
                    {"name": "Civil & Environmental Engineering", "qualifications": ["HND", "BTech", "BSc"]},
                ],
            },
            {
                "name": "Department of Electrical and Computer Engineering",
                "short_name": "ECE",
                "programmes": [
                    {"name": "Electrical & Computer Engineering / Power Systems", "qualifications": ["HND", "BTech", "BSc"]},
                ],
            },
            {
                "name": "Department of Mechanical Engineering",
                "short_name": "ME",
                "programmes": [
                    {"name": "Mechanical Engineering", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Chemical Engineering",
                "short_name": "CHE",
                "programmes": [
                    {"name": "Chemical Engineering", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Building Science and Technology",
                "short_name": "BST",
                "programmes": [
                    {"name": "Building Science and Technology", "qualifications": ["HND"]},
                ],
            },
            {
                "name": "Department of Industrial Computing and Automation",
                "short_name": "ICA",
                "programmes": [
                    {"name": "Industrial Computing and Automation", "qualifications": ["HND"]},
                ],
            },
        ],
    },
    "School of Information Technology": {
        "departments": [
            {
                "name": "Department of Software Engineering",
                "short_name": "SE",
                "programmes": [
                    {"name": "Software Engineering", "qualifications": ["BSc", "MSc"]},
                    {"name": "Applied Software & Data Engineering", "qualifications": ["MSc"]},
                ],
            },
            {
                "name": "Department of Cyber Security",
                "short_name": "CS",
                "programmes": [
                    {"name": "Cyber Security", "qualifications": ["BSc", "MSc"]},
                    {"name": "Cyber and Information Security", "qualifications": ["MSc"]},
                ],
            },
            {
                "name": "Department of Network and Security",
                "short_name": "NS",
                "programmes": [
                    {"name": "Network & Security", "qualifications": ["HND", "BTech"]},
                    {"name": "Computer Science & Network", "qualifications": ["HND", "BTech"]},
                ],
            },
            {
                "name": "Department of Computer Graphics and Web Design",
                "short_name": "CGWD",
                "programmes": [
                    {"name": "Computer Graphics & Web Design", "qualifications": ["HND", "BTech"]},
                ],
            },
            {
                "name": "Department of E-Commerce and Digital Marketing",
                "short_name": "ECDM",
                "programmes": [
                    {"name": "E-Commerce & Digital Marketing", "qualifications": ["HND", "BTech"]},
                ],
            },
        ],
    },
    "School of Health Sciences": {
        "departments": [
            {
                "name": "Department of Nursing",
                "short_name": "NUR",
                "programmes": [
                    {"name": "Nursing", "qualifications": ["HND", "BSc", "Top-Up"]},
                ],
            },
            {
                "name": "Department of Medical Laboratory Science",
                "short_name": "MLS",
                "programmes": [
                    {"name": "Medical Laboratory Science", "qualifications": ["HND", "BSc", "Top-Up"]},
                ],
            },
            {
                "name": "Department of Midwifery",
                "short_name": "MID",
                "programmes": [
                    {"name": "Midwifery", "qualifications": ["HND", "BSc", "Top-Up"]},
                ],
            },
            {
                "name": "Department of Pharmacy Technology",
                "short_name": "PT",
                "programmes": [
                    {"name": "Pharmacy Technology", "qualifications": ["HND", "BSc"]},
                ],
            },
            {
                "name": "Department of Healthcare Management",
                "short_name": "HCM",
                "programmes": [
                    {"name": "Healthcare Management", "qualifications": ["BSc", "Top-Up"]},
                    {"name": "Healthcare Technology", "qualifications": ["BSc", "Top-Up"]},
                ],
            },
            {
                "name": "Department of Health Sanitary Inspection",
                "short_name": "HSI",
                "programmes": [
                    {"name": "Health Sanitary Inspection", "qualifications": ["Top-Up"]},
                ],
            },
        ],
    },
    "School of Arts and Education": {
        "departments": [
            {
                "name": "Department of Educational Administration",
                "short_name": "EA",
                "programmes": [
                    {"name": "Educational Administration & Leadership", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Curriculum Studies",
                "short_name": "CS",
                "programmes": [
                    {"name": "Curriculum Innovation & Development", "qualifications": ["BSc"]},
                ],
            },
            {
                "name": "Department of Educational Psychology",
                "short_name": "EP",
                "programmes": [
                    {"name": "Education Psychology", "qualifications": ["BSc"]},
                ],
            },
        ],
    },
    "School of Journalism and Communication": {
        "departments": [
            {
                "name": "Department of Journalism and Communication",
                "short_name": "JC",
                "programmes": [
                    {"name": "Journalism & Communication", "qualifications": ["BSc"]},
                ],
            },
        ],
    },
    "School of Law": {
        "departments": [
            {
                "name": "Department of Law",
                "short_name": "LAW",
                "programmes": [
                    {"name": "Law", "qualifications": ["LLB"]},
                ],
            },
        ],
    },
}


class Command(BaseCommand):
    help = "Seed CUIB departments and programmes from official academic structure"

    def handle(self, *args, **options):
        self.stdout.write("Seeding CUIB departments and programmes...")

        for school_name, school_data in STRUCTURE.items():
            try:
                school = School.objects.get(name=school_name)
            except School.DoesNotExist:
                self.stdout.write(self.style.WARNING(f"  ⚠ School not found: {school_name}"))
                continue

            self.stdout.write(f"\n{school.name}")

            for dept_data in school_data["departments"]:
                dept, created = Department.objects.get_or_create(
                    school=school,
                    name=dept_data["name"],
                    defaults={"short_name": dept_data["short_name"]},
                )
                if created:
                    self.stdout.write(f"  ✓ Department: {dept.name}")

                for prog_data in dept_data["programmes"]:
                    prog, prog_created = Programme.objects.get_or_create(
                        department=dept,
                        school=school,
                        name=prog_data["name"],
                        defaults={"short_name": prog_data["name"][:30]},
                    )
                    if prog_created:
                        self.stdout.write(f"    ✓ Programme: {prog.name}")

                    # Link qualifications
                    for qual_name in prog_data["qualifications"]:
                        try:
                            qual = Qualification.objects.get(name=qual_name)
                            ProgrammeQualification.objects.get_or_create(
                                programme=prog,
                                qualification=qual,
                            )
                        except Qualification.DoesNotExist:
                            self.stdout.write(
                                self.style.WARNING(
                                    f"      ⚠ Qualification not found: {qual_name}"
                                )
                            )

        self.stdout.write(self.style.SUCCESS("\n✅ Departments and programmes seeded successfully."))

        # Print summary
        dept_count = Department.objects.count()
        prog_count = Programme.objects.count()
        self.stdout.write(f"\nTotal: {dept_count} departments, {prog_count} programmes")

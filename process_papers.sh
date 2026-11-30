#!/bin/bash

# KOMOT Question Paper Processing Script
# This script processes PDF question papers and uploads them to AWS S3

echo "================================================"
echo "KOMOT Question Paper Processor"
echo "================================================"
echo ""

# Check if questions folder exists
QUESTIONS_DIR="/home/reconraven/Documents/projects/questions/past_papers"

if [ ! -d "$QUESTIONS_DIR" ]; then
    echo "❌ Error: Questions directory not found at $QUESTIONS_DIR"
    exit 1
fi

# Count PDF files
PDF_COUNT=$(find "$QUESTIONS_DIR" -type f \( -name "*.pdf" -o -name "*.PDF" \) | wc -l)

echo "📁 Questions directory: $QUESTIONS_DIR"
echo "📄 PDF files found: $PDF_COUNT"
echo ""

if [ "$PDF_COUNT" -eq 0 ]; then
    echo "⚠️  No PDF files found!"
    echo ""
    echo "Please add PDF files to the following folders:"
    echo "  - $QUESTIONS_DIR/SIT/Level_1/"
    echo "  - $QUESTIONS_DIR/SIT/Level_2/"
    echo "  - $QUESTIONS_DIR/SENG/Level_1/"
    echo "  - $QUESTIONS_DIR/SB/Level_1/"
    echo "  - etc..."
    echo ""
    echo "File naming examples:"
    echo "  - CS101_Programming_2023_Semester1.pdf"
    echo "  - Database_Systems_DB201_2023-2024.pdf"
    echo "  - MATH101_Calculus_First_Semester.pdf"
    exit 0
fi

# Activate virtual environment
cd /home/reconraven/Documents/projects/komot/backend
source ../venv/bin/activate

echo "🔧 Running in DRY RUN mode (no changes will be made)"
echo "   This will show you what would be processed..."
echo ""
python manage.py process_question_papers --dry-run

echo ""
echo "================================================"
echo ""
read -p "Do you want to proceed with actual upload? (yes/no): " response

if [ "$response" = "yes" ]; then
    echo ""
    echo "🚀 Processing and uploading papers..."
    echo ""
    python manage.py process_question_papers

    echo ""
    echo "✅ Processing complete!"
    echo ""
    echo "📊 You can now view the papers:"
    echo "   - Frontend: http://localhost:3000/dashboard/library"
    echo "   - API: http://3.80.78.2/api/question-bank/"
else
    echo ""
    echo "❌ Upload cancelled."
fi

echo ""
echo "================================================"

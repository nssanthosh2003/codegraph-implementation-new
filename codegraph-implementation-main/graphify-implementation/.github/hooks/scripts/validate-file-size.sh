#!/bin/bash
# File size validation script
# Ensures files don't exceed 300 lines

set -e

# Colors
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m'

MAX_LINES=300

# Read file path from stdin (hook input)
read -r INPUT
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.filePath // .tool_input.file_path // empty' 2>/dev/null)

if [ -z "$FILE_PATH" ]; then
    # No file path in input, skip validation
    exit 0
fi

# Check if file exists
if [ ! -f "$FILE_PATH" ]; then
    # File doesn't exist yet (create operation), skip
    exit 0
fi

# Count lines
LINE_COUNT=$(wc -l < "$FILE_PATH" | tr -d ' ')

if [ "$LINE_COUNT" -gt "$MAX_LINES" ]; then
    echo -e "${YELLOW}⚠️ WARNING: $FILE_PATH has $LINE_COUNT lines (exceeds $MAX_LINES line limit)${NC}"
    echo "Consider refactoring into smaller files."
    # Return warning but don't block
    exit 0
fi

echo -e "${GREEN}✅ File size OK: $FILE_PATH ($LINE_COUNT lines)${NC}"
exit 0

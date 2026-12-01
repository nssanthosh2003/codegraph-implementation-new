#!/bin/bash
# TypeScript/ESLint check script for post-code-generation validation

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔍 Running TypeScript and ESLint checks..."

# Check if we're in the project root
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Run from project root.${NC}"
    exit 1
fi

# Run TypeScript check
echo "📝 Checking TypeScript..."
if npx tsc --noEmit 2>/dev/null; then
    echo -e "${GREEN}✅ TypeScript: No errors${NC}"
else
    echo -e "${YELLOW}⚠️ TypeScript errors detected${NC}"
    exit 2  # Exit code 2 for auto-fix attempt
fi

# Run ESLint check
echo "🔎 Checking ESLint..."
if npx eslint --quiet . 2>/dev/null; then
    echo -e "${GREEN}✅ ESLint: No errors${NC}"
else
    echo -e "${YELLOW}⚠️ ESLint errors detected${NC}"
    # Try auto-fix
    echo "🔧 Attempting auto-fix..."
    npx eslint --fix . 2>/dev/null || true
    exit 2
fi

echo -e "${GREEN}✅ All quality checks passed!${NC}"
exit 0

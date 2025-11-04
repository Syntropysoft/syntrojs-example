#!/bin/bash
set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Default values
MODE="${1:-local}"
SYNTROJS_VERSION="${2:-0.4.0-alpha.1}"

echo -e "${BLUE}════════════════════════════════════════${NC}"
echo -e "${BLUE}   SyntroJS Examples Test Suite${NC}"
echo -e "${BLUE}════════════════════════════════════════${NC}"

# Function to update package.json
update_dependency() {
    local dep_value=$1
    echo -e "${YELLOW}📝 Updating package.json...${NC}"
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s|\"syntrojs\": \".*\"|\"syntrojs\": \"$dep_value\"|" package.json
    else
        # Linux
        sed -i "s|\"syntrojs\": \".*\"|\"syntrojs\": \"$dep_value\"|" package.json
    fi
    
    echo -e "${GREEN}✓ package.json updated${NC}"
}

# Function to run tests
run_tests() {
    echo -e "\n${YELLOW}🧪 Running tests...${NC}"
    pnpm test
    echo -e "${GREEN}✓ All tests passed!${NC}"
}

# Function to run examples
run_examples() {
    echo -e "\n${YELLOW}🚀 Testing example compilation...${NC}"
    pnpm build
    echo -e "${GREEN}✓ Examples compiled successfully!${NC}"
}

# Main logic
case "$MODE" in
    local)
        echo -e "${BLUE}Mode: LOCAL WORKSPACE${NC}"
        echo -e "Using: workspace:*\n"
        
        update_dependency "workspace:*"
        
        echo -e "${YELLOW}📦 Installing dependencies...${NC}"
        cd .. && pnpm install && cd syntrojs-examples
        echo -e "${GREEN}✓ Dependencies installed${NC}"
        
        run_tests
        run_examples
        
        echo -e "\n${GREEN}════════════════════════════════════════${NC}"
        echo -e "${GREEN}   ✓ LOCAL VERSION TESTS PASSED${NC}"
        echo -e "${GREEN}════════════════════════════════════════${NC}"
        ;;
        
    npm)
        echo -e "${BLUE}Mode: NPM REGISTRY${NC}"
        echo -e "Using: $SYNTROJS_VERSION\n"
        
        update_dependency "$SYNTROJS_VERSION"
        
        echo -e "${YELLOW}📦 Installing dependencies from npm...${NC}"
        pnpm install --force
        echo -e "${GREEN}✓ Dependencies installed${NC}"
        
        run_tests
        run_examples
        
        echo -e "\n${GREEN}════════════════════════════════════════${NC}"
        echo -e "${GREEN}   ✓ NPM VERSION TESTS PASSED${NC}"
        echo -e "${GREEN}════════════════════════════════════════${NC}"
        ;;
        
    both)
        echo -e "${BLUE}Mode: TEST BOTH VERSIONS${NC}\n"
        
        # Test local first
        echo -e "${YELLOW}═══ Testing LOCAL version ═══${NC}\n"
        $0 local
        
        echo -e "\n${YELLOW}═══ Testing NPM version ═══${NC}\n"
        $0 npm "$SYNTROJS_VERSION"
        
        echo -e "\n${GREEN}════════════════════════════════════════${NC}"
        echo -e "${GREEN}   ✓ BOTH VERSIONS PASSED${NC}"
        echo -e "${GREEN}════════════════════════════════════════${NC}"
        ;;
        
    *)
        echo -e "${RED}❌ Invalid mode: $MODE${NC}"
        echo -e "\nUsage:"
        echo -e "  ${YELLOW}./test-version.sh local${NC}                    # Test with local workspace"
        echo -e "  ${YELLOW}./test-version.sh npm [version]${NC}           # Test with npm version"
        echo -e "  ${YELLOW}./test-version.sh both [npm-version]${NC}      # Test both"
        echo -e "\nExamples:"
        echo -e "  ./test-version.sh local"
        echo -e "  ./test-version.sh npm 0.4.0-alpha.1"
        echo -e "  ./test-version.sh both 0.4.0-alpha.1"
        exit 1
        ;;
esac

echo -e "\n${GREEN}Done! 🎉${NC}\n"


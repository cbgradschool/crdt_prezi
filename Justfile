# List documented operations without changing the project.
default:
    @just --list

# Install the pinned JavaScript development dependencies.
install:
    npm ci

# Serve the presentation locally with browser auto-reload.
serve port='8000':
    npm run serve -- --port={{port}}

# Check slides for content overflow.
check:
    npm run check-overflow

# Capture slide screenshots and a PDF.
screenshots:
    mkdir -p screenshots
    npm run screenshots

"""Environment-driven configuration for the app."""

import os

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-5-20250929")
FLASK_SECRET_KEY = os.environ.get("FLASK_SECRET_KEY", "dev")

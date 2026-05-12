"""
app/core/security.py
────────────────────
JWT validation helpers + SlowAPI rate-limit configuration.
"""


import logging
from slowapi import Limiter
from slowapi.util import get_remote_address

logger = logging.getLogger(__name__)

# ── Rate Limiter ──────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=["60/minute"])

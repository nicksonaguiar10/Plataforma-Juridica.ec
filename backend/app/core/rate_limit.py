import time
from collections import defaultdict, deque
from threading import Lock
from typing import Deque, Dict

from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    """Limitador simple en memoria por IP y ruta para proteger endpoints públicos sensibles."""

    def __init__(self, max_requests: int = 30, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            queue = self._hits[key]
            while queue and queue[0] < cutoff:
                queue.popleft()
            if len(queue) >= self.max_requests:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Has realizado demasiadas solicitudes en poco tiempo. Espera unos segundos e intenta nuevamente.",
                )
            queue.append(now)


consultation_limiter = SlidingWindowRateLimiter(max_requests=40, window_seconds=60)
login_limiter = SlidingWindowRateLimiter(max_requests=10, window_seconds=60)


def rate_limit_consultations(request: Request) -> None:
    client_ip = request.client.host if request.client else "unknown"
    consultation_limiter.check(f"consult:{client_ip}")


def rate_limit_login(request: Request) -> None:
    client_ip = request.client.host if request.client else "unknown"
    login_limiter.check(f"login:{client_ip}")

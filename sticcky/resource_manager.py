from __future__ import annotations

import threading
import time
from dataclasses import dataclass

import psutil


@dataclass
class ResourceLimits:
    max_ram_mb: int
    max_cpu_percent: int


class ResourceManager:
    def __init__(self, limits: ResourceLimits, logger) -> None:
        self.limits = limits
        self.logger = logger
        self._stop_event = threading.Event()
        self._thread: threading.Thread | None = None
        self._process = psutil.Process()

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._monitor, daemon=True)
        self._thread.start()
        self.logger.info("Resource monitor started.")

    def stop(self) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=1)
        self.logger.info("Resource monitor stopped.")

    def _monitor(self) -> None:
        while not self._stop_event.is_set():
            mem_mb = self._process.memory_info().rss / (1024 * 1024)
            if mem_mb > self.limits.max_ram_mb:
                self.logger.error(
                    "Memory limit exceeded: %.2f MB > %d MB", mem_mb, self.limits.max_ram_mb
                )
                self._stop_event.set()
                break

            cpu_percent = self._process.cpu_percent(interval=0.1)
            if cpu_percent > self.limits.max_cpu_percent:
                sleep_time = min(0.2, cpu_percent / 100)
                self.logger.info("CPU throttle engaged for %.2fs", sleep_time)
                time.sleep(sleep_time)

            time.sleep(0.1)

from __future__ import annotations

import queue
import threading
import time
import tkinter as tk
from dataclasses import dataclass


@dataclass
class UiMessage:
    text: str


class StickyNoteUI:
    def __init__(self, enabled: bool = True, refresh_ms: int = 300) -> None:
        self.enabled = enabled
        self.refresh_ms = refresh_ms
        self._messages: "queue.Queue[UiMessage]" = queue.Queue()
        self._running = False
        self._thread: threading.Thread | None = None
        self._root: tk.Tk | None = None
        self._text: tk.Text | None = None

    def start(self) -> None:
        if not self.enabled:
            return
        if self._thread and self._thread.is_alive():
            return
        self._running = True
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._running = False
        if self._root:
            self._root.after(0, self._root.destroy)
        if self._thread:
            self._thread.join(timeout=1)

    def post(self, text: str) -> None:
        self._messages.put(UiMessage(text=text))
        if not self.enabled:
            print(text)

    def _run(self) -> None:
        self._root = tk.Tk()
        self._root.title("Sticcky")
        self._root.configure(bg="#ffeb6e")
        self._root.geometry("360x420")
        self._root.resizable(False, False)

        title = tk.Label(
            self._root,
            text="Sticcky",
            bg="#ffeb6e",
            fg="#333333",
            font=("Segoe UI", 16, "bold"),
        )
        title.pack(pady=8)

        self._text = tk.Text(
            self._root,
            bg="#fff7a8",
            fg="#333333",
            wrap="word",
            font=("Segoe UI", 11),
            relief="flat",
            height=18,
        )
        self._text.pack(padx=12, pady=8, fill="both", expand=True)
        self._text.configure(state="disabled")

        self._root.after(self.refresh_ms, self._poll_messages)
        self._root.protocol("WM_DELETE_WINDOW", self.stop)
        self._root.mainloop()

    def _poll_messages(self) -> None:
        if not self._root or not self._running:
            return
        while not self._messages.empty():
            message = self._messages.get_nowait()
            if self._text:
                self._text.configure(state="normal")
                self._text.insert("end", f"{message.text}\n")
                self._text.configure(state="disabled")
                self._text.see("end")
        self._root.after(self.refresh_ms, self._poll_messages)


class ConsoleUI:
    def __init__(self) -> None:
        self.enabled = False

    def start(self) -> None:
        return

    def stop(self) -> None:
        return

    def post(self, text: str) -> None:
        print(text)
        time.sleep(0.05)

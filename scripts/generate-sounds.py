"""Synthesizes every sound in assets/sounds, so the app ships no third-party audio.

The body sounds are stylized illustrations, not clinical recordings.
Usage: python3 scripts/generate-sounds.py
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).parent.parent / "assets" / "sounds"


def render(name, seconds, sample, volume=0.6):
    count = int(RATE * seconds)
    data = [sample(i / RATE) for i in range(count)]
    peak = max(abs(x) for x in data) or 1
    fade = int(RATE * 0.02)
    frames = bytearray()
    for i, x in enumerate(data):
        edge = min(1, i / fade, (count - i) / fade)
        frames += struct.pack("<h", int(32767 * volume * edge * x / peak))
    with wave.open(str(OUT / f"{name}.wav"), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(bytes(frames))


def sine(t, hz):
    return math.sin(2 * math.pi * hz * t)


def notes(sequence, length):
    """Notes that start one after another and ring out."""
    def sample(t):
        return sum(sine(t - s, hz) * math.exp(-(t - s) * 7) for hz, s in sequence if t >= s) * (t < length)
    return sample


class Noise:
    """Low-passed white noise; a smaller `amount` sounds duller."""
    def __init__(self, amount):
        self.amount, self.state, self.random = amount, 0.0, random.Random(7)

    def next(self):
        self.state += self.amount * (self.random.uniform(-1, 1) - self.state)
        return self.state


def thump(t, at, hz, width):
    return sine(t - at, hz) * math.exp(-(((t - at) / width) ** 2))


def heart(t):
    beat = t % 0.57
    return thump(beat, 0.08, 55, 0.035) + 0.7 * thump(beat, 0.28, 75, 0.025)


def breath_envelope(t):
    """Short inhale and longer exhale; returns loudness and whether exhaling."""
    phase = t % 1.45
    if phase < 0.5:
        return math.sin(math.pi * phase / 0.5), False
    if phase < 1.35:
        return 0.8 * math.sin(math.pi * (phase - 0.5) / 0.85), True
    return 0.0, False


def breathing():
    noise = Noise(0.12)
    return lambda t: noise.next() * breath_envelope(t)[0]


def wheezing():
    noise = Noise(0.12)
    def sample(t):
        loudness, exhaling = breath_envelope(t)
        whistle = sum(math.sin(2 * math.pi * hz * t + 3 * sine(t, 5)) for hz in (410, 530, 655)) if exhaling else 0
        return loudness * (noise.next() + 0.05 * whistle)
    return sample


def crackling():
    noise, rng = Noise(0.12), random.Random(5)
    # Short pops during each inhale.
    pops = [(cycle * 1.45 + rng.uniform(0.15, 0.5), rng.uniform(350, 700)) for cycle in range(2) for _ in range(16)]
    return lambda t: noise.next() * breath_envelope(t)[0] + sum(0.35 * thump(t, at, hz, 0.004) for at, hz in pops)


def bowel():
    noise, rng = Noise(0.05), random.Random(3)
    gurgles = [(rng.uniform(0.1, 2.5), rng.uniform(90, 220), rng.uniform(0.04, 0.12)) for _ in range(11)]
    return lambda t: 0.15 * noise.next() + sum(
        math.sin(2 * math.pi * (hz + 60 * sine(t, 9)) * (t - at)) * math.exp(-(((t - at) / width) ** 2))
        for at, hz, width in gurgles)


OUT.mkdir(parents=True, exist_ok=True)
render("beep", 0.14, lambda t: sine(t, 880), 0.25)
render("better", 0.7, notes([(523, 0), (784, 0.14)], 0.7), 0.35)
render("alert", 0.7, lambda t: sine(t, 620 if t % 0.35 < 0.17 else 470), 0.3)
render("success", 1.4, notes([(523, 0), (659, 0.13), (784, 0.26), (1047, 0.39)], 1.4), 0.45)
render("levelUp", 1.6, notes([(392, 0), (523, 0.1), (659, 0.2), (784, 0.3), (1047, 0.45), (1319, 0.6)], 1.6), 0.45)
render("heart", 2.8, heart, 0.9)
render("breathing", 2.9, breathing(), 0.5)
render("wheezing", 2.9, wheezing(), 0.5)
render("crackles", 2.9, crackling(), 0.5)
render("bowel", 2.8, bowel(), 0.6)

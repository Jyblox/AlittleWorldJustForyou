import json
import os
import struct
import zlib

W_ART = 32
H_ART = 40
SCALE = 2
FRAME_W = W_ART * SCALE  # 64
FRAME_H = H_ART * SCALE  # 80

T = (0, 0, 0, 0)
OUTLINE = (34, 24, 38, 255)
HAT_DARK = (28, 26, 38, 255)
HAT_MID = (44, 41, 58, 255)
HAT_HI = (68, 64, 88, 255)
GREEN_DARK = (54, 102, 74, 255)
GREEN_MID = (92, 166, 118, 255)
GREEN_HI = (144, 214, 166, 255)
HAIR_DARK = (82, 50, 38, 255)
HAIR_MID = (124, 79, 58, 255)
HAIR_HI = (166, 114, 86, 255)
SKIN = (252, 226, 208, 255)
SKIN_SHADE = (232, 188, 164, 255)
BLUSH = (242, 148, 178, 255)
EYE = (36, 24, 42, 255)
EYE_SHINE = (255, 250, 245, 255)
DRESS_DARK = (30, 29, 42, 255)
DRESS_MID = (46, 44, 62, 255)
DRESS_HI = (68, 65, 90, 255)
COLLAR = (246, 240, 234, 255)
SATCHEL = (143, 98, 70, 255)
SATCHEL_HI = (182, 132, 98, 255)
BOOT_DARK = (56, 36, 32, 255)
BOOT_MID = (88, 58, 48, 255)
SPARKLE = (255, 244, 184, 255)
SPARKLE_PINK = (249, 168, 212, 255)


class Canvas:
    def __init__(self, w: int = W_ART, h: int = H_ART):
        self.w = w
        self.h = h
        self.grid = [[T for _ in range(w)] for _ in range(h)]

    def set(self, x: int, y: int, col):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.grid[y][x] = col

    def rect(self, x: int, y: int, w: int, h: int, col):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.set(xx, yy, col)

    def ellipse(self, cx: float, cy: float, rx: float, ry: float, col):
        for yy in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for xx in range(int(cx - rx) - 1, int(cx + rx) + 2):
                dx = (xx - cx) / rx
                dy = (yy - cy) / ry
                if dx * dx + dy * dy <= 1.0:
                    self.set(xx, yy, col)

    def apply_outline(self, outline_col=OUTLINE):
        to_mark = []
        for y in range(self.h):
            for x in range(self.w):
                if self.grid[y][x][3] != 0:
                    continue
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < self.w and 0 <= ny < self.h:
                        c = self.grid[ny][nx]
                        if c[3] != 0 and c != SPARKLE and c != SPARKLE_PINK:
                            to_mark.append((x, y))
                            break
        for x, y in to_mark:
            self.grid[y][x] = outline_col

    def to_scaled_rgba(self, scale: int = SCALE) -> bytes:
        rows = bytearray()
        for y in range(self.h):
            row_bytes = bytearray()
            for x in range(self.w):
                r, g, b, a = self.grid[y][x]
                px_bytes = bytes((r, g, b, a)) * scale
                row_bytes.extend(px_bytes)
            for _ in range(scale):
                rows.extend(row_bytes)
        return bytes(rows)


def write_png(path: str, width: int, height: int, rgba_bytes: bytes):
    os.makedirs(os.path.dirname(path), exist_ok=True)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack("!I", len(data))
            + tag
            + data
            + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(rgba_bytes[y * stride : (y + 1) * stride])

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    with open(path, "wb") as f:
        f.write(png)


def draw_wavy_hair_back(c: Canvas, ox: int, oy: int, flow: int = 0):
    # Lush wavy brown hair curtain behind head & shoulders
    c.ellipse(15.5 + ox, 19.5 + oy, 8.2, 6.8, HAIR_DARK)
    c.ellipse(15.5 + ox, 18.8 + oy, 7.6, 6.0, HAIR_MID)
    # Wavy flowing side curls
    c.rect(7 + ox + flow, 19 + oy, 3, 6, HAIR_DARK)
    c.rect(8 + ox + flow, 18 + oy, 3, 8, HAIR_MID)
    c.rect(7 + ox + flow, 24 + oy, 2, 3, HAIR_MID)
    c.rect(21 + ox + flow, 19 + oy, 3, 6, HAIR_DARK)
    c.rect(20 + ox + flow, 18 + oy, 3, 8, HAIR_MID)
    c.rect(22 + ox + flow, 24 + oy, 2, 3, HAIR_MID)
    # Wavy highlights
    c.rect(9 + ox + flow, 20 + oy, 2, 4, HAIR_HI)
    c.rect(20 + ox + flow, 20 + oy, 2, 4, HAIR_HI)


def draw_hat_front_or_back(c: Canvas, ox: int, oy: int, is_back: bool = False):
    # Oversized black witch hat with curved brim and tilted peak
    c.ellipse(15.5 + ox, 11.5 + oy, 10.5, 2.5, HAT_DARK)
    c.ellipse(15.5 + ox, 10.8 + oy, 9.8, 2.1, HAT_MID)
    # Crown & tilted tip
    c.ellipse(15.5 + ox, 8.2 + oy, 6.2, 3.6, HAT_MID)
    c.rect(10 + ox, 6 + oy, 11, 4, HAT_MID)
    c.rect(11 + ox, 4 + oy, 8, 3, HAT_DARK)
    c.rect(13 + ox, 2 + oy, 5, 3, HAT_MID)
    c.rect(15 + ox, 1 + oy, 3, 2, HAT_DARK)
    # Subtle hat shading & rim highlight
    c.rect(12 + ox, 5 + oy, 4, 2, HAT_HI)
    c.rect(9 + ox, 10 + oy, 12, 1, HAT_HI)
    # Hat band
    c.rect(10 + ox, 9 + oy, 11, 1, HAT_DARK)
    # Small green bow / leaf decoration on upper-right of hat
    gx = 19 + ox if not is_back else 19 + ox
    gy = 7 + oy
    c.rect(gx, gy, 3, 2, GREEN_MID)
    c.set(gx, gy, GREEN_HI)
    c.set(gx + 2, gy + 1, GREEN_DARK)
    c.set(gx + 1, gy + 2, GREEN_HI)


def draw_hat_side(c: Canvas, ox: int, oy: int, facing_right: bool):
    s = 1 if facing_right else -1
    cx = 15.5 + ox
    # Side brim extending forward & back
    c.ellipse(cx + s * 0.5, 11.5 + oy, 10.5, 2.3, HAT_DARK)
    c.ellipse(cx + s * 0.5, 10.8 + oy, 9.5, 1.9, HAT_MID)
    # Crown leaning back opposite facing direction
    c.ellipse(cx - s * 1.0, 8.2 + oy, 5.8, 3.5, HAT_MID)
    c.rect(int(cx - 5 - s * 1.5), 5 + oy, 9, 4, HAT_MID)
    c.rect(int(cx - 4 - s * 2.5), 3 + oy, 6, 3, HAT_DARK)
    c.rect(int(cx - 3 - s * 3.5), 1 + oy, 4, 2, HAT_MID)
    c.rect(int(cx - 3 + s * 1), 10 + oy, 7, 1, HAT_HI)
    # Green leaf/bow on side of hat
    gx = int(cx + s * 3)
    c.rect(gx, 7 + oy, 3, 2, GREEN_MID)
    c.set(gx, 7 + oy, GREEN_HI)
    c.set(gx + 1, 8 + oy, GREEN_DARK)


def draw_witch(direction: str, action: str, frame: int) -> Canvas:
    c = Canvas()

    # Animation offsets
    bob = 0
    hat_bob = 0
    leg_l = 0
    leg_r = 0
    arm_raise = 0
    lean = 0
    hair_flow = 0

    if action == "idle":
        bob = 1 if frame == 1 else 0
        hat_bob = 1 if frame == 1 else 0
    elif action == "walk":
        # 4-frame stride: [contact, lift-L, contact, lift-R]
        bob = -1 if frame in (1, 3) else 0
        hat_bob = -1 if frame in (1, 3) else 0
        if frame == 1:
            leg_l, leg_r = -1, 1
            hair_flow = -1
        elif frame == 3:
            leg_l, leg_r = 1, -1
            hair_flow = 1
    elif action == "run":
        bob = -2 if frame in (1, 3) else 0
        hat_bob = -2 if frame in (1, 3) else 0
        lean = 1
        if frame == 1:
            leg_l, leg_r = -2, 2
            hair_flow = -1
        elif frame == 3:
            leg_l, leg_r = 2, -2
            hair_flow = 1
    elif action == "interact":
        bob = -1 if frame == 0 else 0
        arm_raise = 1

    ox = lean if direction == "right" else (-lean if direction == "left" else 0)
    oy = bob
    lift = 2 if action == "run" else 1

    if direction == "down":
        # 1. Long wavy hair behind shoulders
        draw_wavy_hair_back(c, ox, oy, hair_flow)

        # 2. Small boots (never slide when idle)
        ly = 33 + (-lift if leg_l < 0 else 0)
        ry = 33 + (-lift if leg_r < 0 else 0)
        c.rect(11 + ox, ly, 3, 4, BOOT_DARK)
        c.rect(11 + ox, ly, 2, 2, BOOT_MID)
        c.rect(17 + ox, ry, 3, 4, BOOT_DARK)
        c.rect(17 + ox, ry, 2, 2, BOOT_MID)

        # 3. Dark flared dress & small light collar + green ribbon tie
        c.rect(11 + ox, 22 + oy, 9, 6, DRESS_MID)
        c.rect(10 + ox, 26 + oy, 11, 7, DRESS_MID)
        c.rect(10 + ox, 31 + oy, 11, 2, DRESS_DARK)
        c.rect(12 + ox, 27 + oy, 2, 5, DRESS_HI)
        # Light collar & green tie
        c.rect(13 + ox, 22 + oy, 5, 2, COLLAR)
        c.rect(15 + ox, 23 + oy, 1, 3, GREEN_MID)
        c.set(14 + ox, 23 + oy, GREEN_HI)
        c.set(16 + ox, 23 + oy, GREEN_HI)
        # Tiny brown satchel on hip
        c.rect(18 + ox, 26 + oy, 3, 4, SATCHEL)
        c.set(19 + ox, 27 + oy, SATCHEL_HI)

        # 4. Arms (interact raises hand!)
        if arm_raise:
            c.rect(8 + ox, 19 + oy, 2, 4, DRESS_MID)
            c.rect(8 + ox, 17 + oy, 2, 2, SKIN)
            c.rect(21 + ox, 23 + oy, 2, 4, DRESS_MID)
            c.rect(21 + ox, 27 + oy, 2, 2, SKIN)
        else:
            c.rect(9 + ox, 23 + oy + (1 if leg_l > 0 else 0), 2, 4, DRESS_MID)
            c.rect(9 + ox, 27 + oy + (1 if leg_l > 0 else 0), 2, 1, SKIN)
            c.rect(20 + ox, 23 + oy + (1 if leg_r > 0 else 0), 2, 4, DRESS_MID)
            c.rect(20 + ox, 27 + oy + (1 if leg_r > 0 else 0), 2, 1, SKIN)

        # 5. Head & cute chibi face
        c.rect(11 + ox, 13 + oy, 9, 9, SKIN)
        c.rect(11 + ox, 20 + oy, 9, 2, SKIN_SHADE)
        # Eyes & blush
        c.rect(12 + ox, 17 + oy, 2, 2, EYE)
        c.set(12 + ox, 17 + oy, EYE_SHINE)
        c.rect(17 + ox, 17 + oy, 2, 2, EYE)
        c.set(17 + ox, 17 + oy, EYE_SHINE)
        c.rect(11 + ox, 19 + oy, 2, 1, BLUSH)
        c.rect(18 + ox, 19 + oy, 2, 1, BLUSH)

        # 6. Bangs & framing wavy brown hair
        c.rect(10 + ox, 12 + oy, 11, 4, HAIR_MID)
        c.rect(12 + ox, 12 + oy, 7, 2, HAIR_HI)
        c.set(15 + ox, 15 + oy, SKIN)  # cute center hair part
        c.rect(9 + ox, 14 + oy, 2, 12, HAIR_MID)
        c.rect(20 + ox, 14 + oy, 2, 12, HAIR_MID)
        c.rect(9 + ox, 16 + oy, 1, 5, HAIR_HI)
        c.rect(21 + ox, 16 + oy, 1, 5, HAIR_HI)

        # 7. Oversized black witch hat
        draw_hat_front_or_back(c, ox, hat_bob, is_back=False)

    elif direction == "up":
        # Facing away: NO face, full wavy hair + green hair bow at back!
        # 1. Boots
        ly = 33 + (-lift if leg_l < 0 else 0)
        ry = 33 + (-lift if leg_r < 0 else 0)
        c.rect(11 + ox, ly, 3, 4, BOOT_DARK)
        c.rect(17 + ox, ry, 3, 4, BOOT_DARK)

        # 2. Dark dress back
        c.rect(10 + ox, 23 + oy, 11, 10, DRESS_MID)
        c.rect(10 + ox, 31 + oy, 11, 2, DRESS_DARK)
        c.rect(9 + ox, 23 + oy, 2, 5, DRESS_DARK)
        c.rect(20 + ox, 23 + oy, 2, 5, DRESS_DARK)
        if arm_raise:
            c.rect(8 + ox, 19 + oy, 2, 4, DRESS_MID)
            c.set(8 + ox, 18 + oy, SKIN)

        # 3. Full lush wavy brown hair covering back of head & shoulders
        c.ellipse(15.5 + ox, 19 + oy, 7.6, 8.2, HAIR_MID)
        c.rect(8 + ox + hair_flow, 18 + oy, 15, 8, HAIR_MID)
        c.rect(9 + ox + hair_flow, 25 + oy, 3, 3, HAIR_DARK)
        c.rect(19 + ox + hair_flow, 25 + oy, 3, 3, HAIR_DARK)
        c.rect(13 + ox + hair_flow, 26 + oy, 5, 2, HAIR_DARK)
        # Wavy hair highlights
        c.rect(10 + ox, 15 + oy, 2, 6, HAIR_HI)
        c.rect(19 + ox, 15 + oy, 2, 6, HAIR_HI)
        c.rect(14 + ox, 19 + oy, 3, 5, HAIR_HI)

        # 4. Signature sage-green bow in hair (from Up reference!)
        c.rect(13 + ox, 20 + oy, 2, 2, GREEN_MID)
        c.rect(16 + ox, 20 + oy, 2, 2, GREEN_MID)
        c.set(15 + ox, 20 + oy, GREEN_HI)
        c.rect(14 + ox, 22 + oy, 1, 2, GREEN_DARK)
        c.rect(16 + ox, 22 + oy, 1, 2, GREEN_DARK)

        # 5. Back of oversized black witch hat
        draw_hat_front_or_back(c, ox, hat_bob, is_back=True)

    else:
        # True side-profile for LEFT and RIGHT!
        fr = direction == "right"
        s = 1 if fr else -1

        # 1. Side boots with proper stride
        front_x = 14 + ox + (leg_l * s)
        back_x = 14 + ox - (leg_r * s)
        c.rect(back_x, 33, 3, 4, BOOT_DARK)
        c.rect(front_x, 33 + (-lift if action in ("walk", "run") and frame in (1, 3) else 0), 3, 4, BOOT_MID)

        # 2. Side dress & light collar peek
        c.rect(10 + ox, 22 + oy, 11, 11, DRESS_MID)
        c.rect(10 + ox, 31 + oy, 11, 2, DRESS_DARK)
        # Light collar & green ribbon at front neck
        cx_col = 18 + ox if fr else 11 + ox
        c.rect(cx_col, 22 + oy, 3, 2, COLLAR)
        c.set(cx_col + (1 if fr else 0), 24 + oy, GREEN_MID)
        # Satchel on side hip
        sx = 13 + ox if fr else 15 + ox
        c.rect(sx, 26 + oy, 3, 4, SATCHEL)
        c.set(sx + 1, 27 + oy, SATCHEL_HI)

        # 3. Side head & profile face
        c.rect(11 + ox, 13 + oy, 9, 9, SKIN)
        c.rect(11 + ox, 20 + oy, 9, 2, SKIN_SHADE)
        eye_x = 17 + ox if fr else 12 + ox
        c.rect(eye_x, 17 + oy, 2, 2, EYE)
        c.set(eye_x, 17 + oy, EYE_SHINE)
        blush_x = 16 + ox if fr else 13 + ox
        c.rect(blush_x, 19 + oy, 2, 1, BLUSH)

        # 4. Long wavy brown hair cascading down the BACK of the head!
        back_hair_x = 8 + ox if fr else 17 + ox
        c.rect(11 + ox, 12 + oy, 9, 3, HAIR_MID)
        # Thick wavy curtain with tapered curls down the back
        c.rect(back_hair_x + hair_flow, 13 + oy, 6, 13, HAIR_MID)
        c.rect(back_hair_x + (0 if fr else 2) + hair_flow, 17 + oy, 5, 10, HAIR_MID)
        c.rect(back_hair_x + 1 + hair_flow, 26 + oy, 3, 3, HAIR_DARK)
        c.rect(back_hair_x + 2, 15 + oy, 2, 8, HAIR_HI)
        # Side bangs framing forehead
        bang_x = 18 + ox if fr else 11 + ox
        c.rect(bang_x, 14 + oy, 2, 3, HAIR_MID)

        # 5. Side arm (raises on interact!)
        arm_x = 15 + ox if fr else 14 + ox
        if arm_raise:
            c.rect(arm_x + s * 2, 19 + oy, 2, 4, DRESS_HI)
            c.rect(arm_x + s * 3, 18 + oy, 2, 2, SKIN)
        else:
            swing = leg_l
            c.rect(arm_x + swing, 23 + oy, 2, 4, DRESS_HI)
            c.rect(arm_x + swing, 27 + oy, 2, 2, SKIN)

        # 6. Side witch hat
        draw_hat_side(c, ox, hat_bob, fr)

    # Apply crisp 1px dark silhouette outline
    c.apply_outline(OUTLINE)

    # Interact sparkle ticks above hat (matching "Talk" row in reference!)
    if action == "interact":
        tx = 7 if direction != "right" else 22
        ty = 4 if frame == 0 else 5
        c.set(tx, ty, SPARKLE)
        c.set(tx + 1, ty + 1, SPARKLE)
        c.set(tx + 2, ty, SPARKLE_PINK)
        c.set(tx, ty + 2, SPARKLE_PINK)

    return c


def main():
    base = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "public",
        "assets",
        "character",
    )
    directions = ["down", "left", "right", "up"]
    # 12 frames per row: idle(2), walk(4), run(4), interact(2)
    actions = [
        ("idle", 2),
        ("walk", 4),
        ("run", 4),
        ("interact", 2),
    ]

    cols = 12
    rows = len(directions)
    sheet_w = cols * FRAME_W
    sheet_h = rows * FRAME_H
    sheet_rgba = bytearray(sheet_w * sheet_h * 4)

    manifest_frames = {}

    for r_idx, direction in enumerate(directions):
        col_idx = 0
        manifest_frames[direction] = {}
        for action, count in actions:
            manifest_frames[direction][action] = []
            for f in range(count):
                canvas = draw_witch(direction, action, f)
                rgba = canvas.to_scaled_rgba(SCALE)
                rel = f"{direction}/{action}-{f}.png"
                write_png(os.path.join(base, rel), FRAME_W, FRAME_H, rgba)

                # Blit into aligned spritesheet
                dx = col_idx * FRAME_W
                dy = r_idx * FRAME_H
                for py in range(FRAME_H):
                    src_start = py * FRAME_W * 4
                    dst_start = ((dy + py) * sheet_w + dx) * 4
                    sheet_rgba[dst_start : dst_start + FRAME_W * 4] = rgba[
                        src_start : src_start + FRAME_W * 4
                    ]

                manifest_frames[direction][action].append(
                    {"file": rel, "sheetIndex": r_idx * cols + col_idx}
                )
                col_idx += 1

    write_png(
        os.path.join(base, "witch-spritesheet.png"),
        sheet_w,
        sheet_h,
        bytes(sheet_rgba),
    )

    manifest = {
        "frameWidth": FRAME_W,
        "frameHeight": FRAME_H,
        "anchor": {"x": 0.5, "y": 0.88},
        "columns": cols,
        "rows": rows,
        "spritesheet": "witch-spritesheet.png",
        "directions": manifest_frames,
    }
    with open(os.path.join(base, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(
        f"Generated {rows * cols} transparent PNG frames ({FRAME_W}x{FRAME_H}) + witch-spritesheet.png in {base}"
    )


if __name__ == "__main__":
    main()

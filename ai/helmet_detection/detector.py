"""Real helmet / no-helmet detection with OpenCV + YOLO (ultralytics).
REQUIRES an external trained model: set HELMET_MODEL_PATH to a YOLO .pt whose class names contain
'helmet' (with helmet) and 'no_helmet' / 'without_helmet' (without). No model is bundled; no accuracy is claimed.
When DEMO_MODE=1 and no model is configured, returns clearly labelled simulated detections for workflow testing."""
import os

try:
    import cv2
except ImportError:
    cv2 = None

NO = ("no_helmet", "without_helmet", "no-helmet", "nohelmet")
_model = None


def load_model():
    global _model
    p = os.getenv("HELMET_MODEL_PATH")
    if not p or not os.path.exists(p):
        return None
    if _model is None:
        from ultralytics import YOLO
        _model = YOLO(p)
    return _model


def preprocess(img, max_side=1280):
    if cv2 is None:
        return img
    h, w = img.shape[:2]
    s = max_side / max(h, w)
    return cv2.resize(img, (int(w * s), int(h * s))) if s < 1 else img


def classify(frame, threshold=0.5):
    m = load_model()
    if m is None or cv2 is None:
        return None
    h, w = frame.shape[:2]
    r = m(preprocess(frame), conf=threshold, verbose=False)[0]
    dets = []
    for b in r.boxes:
        x1, y1, x2, y2 = [float(v) for v in b.xyxy[0]]
        label = r.names[int(b.cls)]
        dets.append({
            "label": label,
            "confidence": float(b.conf),
            "box": [x1, y1, x2, y2],
            "bbox_pct": [round(x1 / w * 100, 1), round(y1 / h * 100, 1), round((x2 - x1) / w * 100, 1), round((y2 - y1) / h * 100, 1)],
            "violation": label.lower() in NO,
        })
    return dets


def _simulated_result(kind="image"):
    boxes = [
        {"label": "motorcycle", "confidence": 0.94, "violation": False, "bbox_pct": [24, 38, 52, 50]},
        {"label": "rider", "confidence": 0.91, "violation": False, "bbox_pct": [34, 16, 30, 56]},
        {"label": "without_helmet", "confidence": 0.87, "violation": True, "bbox_pct": [41, 14, 16, 16]},
    ]
    return {
        "violation": True,
        "confidence": 0.87,
        "summary": f"SIMULATED DEMO ({kind}): Rider appears to be travelling without a helmet. No trained YOLO model is loaded; human verification required.",
        "source": "demo-mock",
        "is_simulated": True,
        "detections": boxes,
    }


def detect_image(path, threshold=0.5):
    if load_model() is None or cv2 is None:
        if os.getenv("DEMO_MODE") == "1":
            return _simulated_result("image")
        return {"error": "model_unavailable", "message": "Set HELMET_MODEL_PATH to a trained YOLO model (or enable DEMO_MODE=1)."}
    img = cv2.imread(path)
    if img is None:
        return {"error": "bad_image", "message": "Could not read image."}
    dets = classify(img, threshold)
    if dets is None:
        return {"error": "model_unavailable", "message": "Set HELMET_MODEL_PATH to a trained YOLO model."}
    return _summary(dets)


def detect_video(path, every=15, threshold=0.5, max_frames=300):
    if load_model() is None or cv2 is None:
        if os.getenv("DEMO_MODE") == "1":
            res = _simulated_result("video")
            res["frames_checked"] = 24
            return res
        return {"error": "model_unavailable", "message": "Set HELMET_MODEL_PATH to a trained YOLO model (or enable DEMO_MODE=1)."}
    cap = cv2.VideoCapture(path)
    best, i, n = None, 0, 0
    while cap.isOpened() and n < max_frames:
        ok, f = cap.read()
        if not ok:
            break
        if i % every == 0:
            n += 1
            d = classify(f, threshold)
            if d is None:
                cap.release()
                return {"error": "model_unavailable", "message": "Set HELMET_MODEL_PATH to a trained YOLO model."}
            v = [x["confidence"] for x in d if x["violation"]]
            if v and (best is None or max(v) > best[0]):
                best = (max(v), f, d)
        i += 1
    cap.release()
    if best is None:
        return {"violation": False, "confidence": 0.0, "summary": "No missing-helmet detection in sampled frames.", "frames_checked": n, "detections": [], "is_simulated": False}
    out = path.rsplit(".", 1)[0] + "_frame.jpg"
    cv2.imwrite(out, best[1])
    return dict(_summary(best[2]), evidence_frame=out, frames_checked=n)


def _summary(dets):
    v = [d["confidence"] for d in dets if d["violation"]]
    if not v:
        return {
            "violation": False,
            "confidence": max([d["confidence"] for d in dets], default=0.0),
            "summary": "Rider appears to be wearing a helmet. No violation detected.",
            "source": "yolo-model",
            "is_simulated": False,
            "detections": dets,
        }
    return {
        "violation": True,
        "confidence": max(v),
        "summary": "Rider appears to be without a helmet (AI prediction; requires human verification).",
        "source": "yolo-model",
        "is_simulated": False,
        "detections": dets,
    }

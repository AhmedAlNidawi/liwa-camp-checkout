from ultralytics import YOLO

TYPES = ["bottle", "can", "cup", "film", "paper", "cig", "glass", "other"]
TACO = ["other", "other", "bottle", "glass", "can", "paper", "cig", "cup", "other", "other", "other",
        "paper", "film", "other", "other", "other", "other", "other"]
BEACH = dict(bag="film", packet="film", polythene="film", bottle="bottle", cup="cup", bottle_cap="other",
             fishing_item="other", net="other", others="other", rope="other", spoon="other", straw="other",
             sunglass="other", toy="other")

if __name__ == "__main__":
    with open("ds.yaml", "w") as f:
        f.write(f"path: ds\ntrain: images/train\nval: images/val\nnames: {TYPES}\n")
    model = YOLO("litter_lens_yolov8n.pt")
    model.train(data="ds.yaml", epochs=6, imgsz=448, batch=16, device="cpu", optimizer="AdamW", lr0=0.0008, lrf=0.05,
                warmup_epochs=0.3, cos_lr=True, mosaic=0.3, close_mosaic=1, degrees=10, scale=0.4,
                hsv_h=0.02, hsv_s=0.5, hsv_v=0.4, flipud=0.3)
    model.export(format="onnx", imgsz=640, opset=12, simplify=True)

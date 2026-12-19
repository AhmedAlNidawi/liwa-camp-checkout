"""How we trained litter-model-ours.onnx (18 December 2026, on two ordinary processor cores, about 90 minutes).

We did not start from zero. We started from the YOLOv8n litter model in github.com/kanakesh2006/Litter_Lens
and trained it further on three kinds of photo:
  2,400 pictures of litter on streets and grass   TACO, the copy in github.com/mareckfrie/Trash-detection (CC BY 4.0).
                                                  These are varied copies of about 1,000 photos
  2,400 pictures of litter on a sandy beach       Cox's Bazar plastic waste, github.com/MDrakib-uddin (CC BY 4.0)
    300 clean desert photos with no litter        from a public landscape photo set, so dunes are not mistaken for litter
None of the photos in our accuracy test were used here. After training we picked how strict the AI should be
with the test photos, so treat the scores as a little generous.

To run it: pip install ultralytics onnx onnxslim, put the photos and labels in ds/images and ds/labels, then
  python train_model.py
"""
from ultralytics import YOLO

# one shared list of litter types for both photo sets
TYPES = ["bottle", "can", "cup", "film", "paper", "cig", "glass", "other"]
TACO = ["other", "other", "bottle", "glass", "can", "paper", "cig", "cup", "other", "other", "other",
        "paper", "film", "other", "other", "other", "other", "other"]          # TACO type number -> our type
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

import os
import sys
from paddleocr import PaddleOCR

# Disable model source connectivity check
os.environ["PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK"] = "True"

ocr = PaddleOCR(
    use_doc_orientation_classify=True,
    use_doc_unwarping=False,
    use_textline_orientation=False,
    lang="en"
)

if len(sys.argv) < 2:
    print("Usage: python ocr.py <image_path>")
    sys.exit(1)

image_path = sys.argv[1]

result = ocr.predict(image_path)

text = ""
for page in result:
    if "rec_texts" in page:
        text += " ".join(page["rec_texts"]) + "\n"

print(text)
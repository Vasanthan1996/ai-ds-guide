"""Pre-fill the dataset/model caches used by the deep-learning and NLP pages.

On a normal machine you do NOT need this: `keras.datasets.mnist.load_data()`, torchvision and
NLTK download what they need automatically. This helper exists for restricted build
environments where only GitHub is reachable. It writes to the standard cache locations:

  ~/.keras/datasets/   mnist.npz, fashion-mnist/*.gz, CIFAR-10 archive
  ~/.keras/models/     MobileNetV2 ImageNet weights (no-top, 160 px and 224 px)
  ~/datasets/          torchvision layout for MNIST / FashionMNIST (raw idx files)
  ~/nltk_data/         movie_reviews, twitter_samples, stopwords, punkt_tab, wordnet, reuters,
                       gutenberg, brown, words, maxent_ne_chunker_tab, vader_lexicon

Run:  python3 scripts/data/fetch_dl_cache.py [mnist fashion cifar weights nltk glove]
"""
from __future__ import annotations

import gzip
import io
import pickle
import shutil
import sys
import tarfile
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

HOME = Path.home()
KERAS_DS = HOME / ".keras" / "datasets"
KERAS_MODELS = HOME / ".keras" / "models"
TORCH_ROOT = HOME / "datasets"
NLTK_DIR = HOME / "nltk_data"
RAW = "https://raw.githubusercontent.com"


def fetch(url: str, retries: int = 4) -> bytes:
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return r.read()
        except Exception:  # noqa: BLE001
            if attempt == retries - 1:
                raise
    raise RuntimeError(url)


def idx_files(base: str) -> dict[str, bytes]:
    names = ["train-images-idx3-ubyte.gz", "train-labels-idx1-ubyte.gz",
             "t10k-images-idx3-ubyte.gz", "t10k-labels-idx1-ubyte.gz"]
    return {n: fetch(f"{base}/{n}") for n in names}


def parse_idx(gz: bytes, images: bool) -> np.ndarray:
    raw = gzip.decompress(gz)
    arr = np.frombuffer(raw, np.uint8, offset=16 if images else 8)
    return arr.reshape(-1, 28, 28) if images else arr


def torch_raw(folder: str, files: dict[str, bytes]) -> None:
    out = TORCH_ROOT / folder / "raw"
    out.mkdir(parents=True, exist_ok=True)
    for name, gz in files.items():
        (out / name).write_bytes(gz)
        (out / name[:-3]).write_bytes(gzip.decompress(gz))


def mnist() -> None:
    files = idx_files(f"{RAW}/fgnt/mnist/master")
    KERAS_DS.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(KERAS_DS / "mnist.npz",
                        x_train=parse_idx(files["train-images-idx3-ubyte.gz"], True),
                        y_train=parse_idx(files["train-labels-idx1-ubyte.gz"], False),
                        x_test=parse_idx(files["t10k-images-idx3-ubyte.gz"], True),
                        y_test=parse_idx(files["t10k-labels-idx1-ubyte.gz"], False))
    torch_raw("MNIST", files)
    print("✓ MNIST")


def fashion() -> None:
    files = idx_files(f"{RAW}/zalandoresearch/fashion-mnist/master/data/fashion")
    out = KERAS_DS / "fashion-mnist"
    out.mkdir(parents=True, exist_ok=True)
    for name, gz in files.items():
        (out / name).write_bytes(gz)
    torch_raw("FashionMNIST", files)
    print("✓ Fashion-MNIST")


CIFAR_CLASSES = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"]


def cifar() -> None:
    from PIL import Image

    base = f"{RAW}/YoongiKim/CIFAR-10-images/master"
    jobs = [(split, c, i) for split, n in (("train", 5000), ("test", 1000)) for c in range(10) for i in range(n)]

    def get(job):
        split, c, i = job
        img = Image.open(io.BytesIO(fetch(f"{base}/{split}/{CIFAR_CLASSES[c]}/{i:04d}.jpg"))).convert("RGB")
        return job, np.asarray(img, dtype=np.uint8)

    data = {}
    with ThreadPoolExecutor(48) as pool:
        for k, (job, arr) in enumerate(pool.map(get, jobs), 1):
            data[job] = arr
            if k % 10000 == 0:
                print(f"  CIFAR-10: {k:,}/{len(jobs):,} images")

    def batch(items):
        x = np.stack([data[j].transpose(2, 0, 1).reshape(-1) for j in items])   # CHW flattened, like the original
        return {b"data": x, b"labels": [j[1] for j in items]}

    rng = np.random.default_rng(0)
    train = [j for j in jobs if j[0] == "train"]
    rng.shuffle(train)
    test = [j for j in jobs if j[0] == "test"]
    rng.shuffle(test)
    tmp = Path("/tmp/cifar-build/cifar-10-batches-py")
    shutil.rmtree(tmp.parent, ignore_errors=True)
    tmp.mkdir(parents=True)
    for b in range(5):
        with open(tmp / f"data_batch_{b + 1}", "wb") as f:
            pickle.dump(batch(train[b * 10000:(b + 1) * 10000]), f)
    with open(tmp / "test_batch", "wb") as f:
        pickle.dump(batch(test), f)
    with open(tmp / "batches.meta", "wb") as f:
        pickle.dump({b"label_names": [c.encode() for c in CIFAR_CLASSES]}, f)
    KERAS_DS.mkdir(parents=True, exist_ok=True)
    with tarfile.open(KERAS_DS / "cifar-10-batches-py-target_archive", "w:gz") as tar:
        tar.add(tmp, arcname="cifar-10-batches-py")
    print("✓ CIFAR-10")


def weights() -> None:
    KERAS_MODELS.mkdir(parents=True, exist_ok=True)
    base = "https://github.com/JonathanCMitchell/mobilenet_v2_keras/releases/download/v1.1"
    for name in ("mobilenet_v2_weights_tf_dim_ordering_tf_kernels_1.0_160_no_top.h5",
                 "mobilenet_v2_weights_tf_dim_ordering_tf_kernels_1.0_224.h5"):
        (KERAS_MODELS / name).write_bytes(fetch(f"{base}/{name}"))
    (KERAS_MODELS / "imagenet_class_index.json").write_bytes(
        fetch(f"{RAW}/raghakot/keras-vis/master/resources/imagenet_class_index.json"))
    print("✓ MobileNetV2 weights + ImageNet class index")


def nltk() -> None:
    packages = {"corpora": ["movie_reviews", "twitter_samples", "stopwords", "wordnet", "omw-1.4",
                            "reuters", "gutenberg", "brown", "words"],
                "tokenizers": ["punkt_tab"], "taggers": ["averaged_perceptron_tagger_eng"],
                "chunkers": ["maxent_ne_chunker_tab"], "sentiment": ["vader_lexicon"]}
    for folder, names in packages.items():
        target = NLTK_DIR / folder
        target.mkdir(parents=True, exist_ok=True)
        for name in names:
            blob = fetch(f"{RAW}/nltk/nltk_data/gh-pages/packages/{folder}/{name}.zip")
            (target / f"{name}.zip").write_bytes(blob)
            with zipfile.ZipFile(io.BytesIO(blob)) as z:
                z.extractall(target)
    print("✓ NLTK data")


def glove() -> None:
    """GloVe 100-d vectors via gensim-data (hosted as GitHub release assets) → ~/gensim-data."""
    import gensim.downloader as api

    api.load("glove-wiki-gigaword-100")
    print("✓ GloVe (glove-wiki-gigaword-100)")


if __name__ == "__main__":
    tasks = sys.argv[1:] or ["mnist", "fashion", "weights", "nltk", "cifar", "glove"]
    for task in tasks:
        globals()[task]()

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from copilot.core import kt  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_ledger():
    kt.reset()                       # every test starts from the same HRMS state
    yield


@pytest.fixture
def client():
    from fastapi.testclient import TestClient

    from copilot.api import app
    return TestClient(app)

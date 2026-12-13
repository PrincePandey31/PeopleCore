import pytest
from ingest_policies import normalize

sample = {"key":"leave", "title":"Leave policy", "scope":"POLICY", "content":"Submit annual leave through the portal."}

def test_deduplication_and_normalization():
    assert len(normalize([sample, {**sample,"content":"Submit  annual leave through the portal."}])) == 1

def test_conflicting_duplicates():
    with pytest.raises(ValueError):
        normalize([sample,{**sample,"content":"Use a different fictional leave policy."}])

def test_empty_content():
    with pytest.raises(ValueError):
        normalize([{**sample,"content":"   "}])

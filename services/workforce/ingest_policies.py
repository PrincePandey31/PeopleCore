"""Import approved synthetic policy text through the authorized Express API."""
import argparse
import json
import os
import unicodedata
from pathlib import Path
import httpx
from pydantic import BaseModel, ConfigDict, Field
from typing import Literal

class Policy(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    key: str = Field(pattern=r"^[a-z0-9-]{1,64}$")
    title: str = Field(min_length=3, max_length=120)
    scope: Literal["POLICY", "HR"]
    content: str = Field(min_length=20, max_length=12000)

def normalize(records):
    if not isinstance(records, list) or len(records) > 100:
        raise ValueError("Expected at most 100 policies")
    unique = {}
    for raw in records:
        p = Policy.model_validate(raw)
        p = Policy.model_validate({**p.model_dump(), "content": " ".join(unicodedata.normalize("NFKC", p.content).split())})
        if p.key in unique and unique[p.key] != p:
            raise ValueError("Conflicting duplicate key: " + p.key)
        unique[p.key] = p
    return list(unique.values())

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    if args.file.stat().st_size > 1024 * 1024:
        raise SystemExit("File is too large")
    policies = normalize(json.loads(args.file.read_text(encoding="utf-8")))
    token = os.environ.get("PEOPLECORE_HR_ACCESS_TOKEN")
    if not token:
        raise SystemExit("Set PEOPLECORE_HR_ACCESS_TOKEN to a current demo HR access token")
    with httpx.Client(base_url="http://127.0.0.1:5100/v1/", headers={"Authorization": "Bearer " + token}, timeout=15, trust_env=False) as client:
        for p in policies:
            response = client.put("ai/policies", json=p.model_dump())
            if not response.is_success:
                raise SystemExit(f"Stopped at {p.key}: HTTP {response.status_code}. Retry the same file after correcting the failure; keys are stable.")
            print("Indexed", p.key)

if __name__ == "__main__":
    main()

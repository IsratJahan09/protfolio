import json

from sqlalchemy.orm import Session

from .config import get_settings
from .models import Project, Publication


def load_portfolio() -> dict:
    return json.loads(get_settings().data_file.read_text(encoding="utf-8"))


def seed(db: Session) -> None:
    """Insert projects/publications from data/portfolio.json if the tables are empty (idempotent)."""
    data = load_portfolio()
    if db.query(Project).count() == 0:
        for i, p in enumerate(data.get("projects", [])):
            db.add(Project(id=p["id"], name=p["name"], tagline=p.get("tagline", ""), stack=p.get("stack", []),
                           highlights=p.get("highlights", []), repo=p.get("repo", ""), demo=p.get("demo", ""), sort_order=i))
    if db.query(Publication).count() == 0:
        for p in data.get("publications", []):
            db.add(Publication(title=p["title"], venue=p.get("venue", ""), status=p.get("status", ""), url=p.get("url", ""), plain=p.get("plain", "")))
    db.commit()

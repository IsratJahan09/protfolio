from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Project, Publication
from ..schemas import ProjectOut, PublicationOut
from ..seed import load_portfolio

router = APIRouter(prefix="/api", tags=["portfolio"])


@router.get("/profile")
def profile() -> dict:
    d = load_portfolio()
    p = dict(d["profile"])
    if not p.get("showPhone"):
        p.pop("phone", None)
    return {"profile": p, "education": d["education"], "experience": d["experience"], "timeline": d["timeline"]}


@router.get("/skills")
def skills() -> dict:
    return load_portfolio()["skills"]


@router.get("/achievements")
def achievements() -> dict:
    d = load_portfolio()
    return {"achievements": d["achievements"], "competitive": d["competitive"], "certificates": d["certificates"]}


@router.get("/projects", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.query(Project).order_by(Project.sort_order).all()


@router.get("/publications", response_model=list[PublicationOut])
def list_publications(db: Session = Depends(get_db)):
    return db.query(Publication).all()

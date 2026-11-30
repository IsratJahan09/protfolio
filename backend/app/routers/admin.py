from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Message, Project
from ..schemas import MessageOut, ProjectIn, ProjectOut
from ..security import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/messages", response_model=list[MessageOut])
def messages(unread_only: bool = False, db: Session = Depends(get_db)):
    q = db.query(Message)
    if unread_only:
        q = q.filter(Message.read.is_(False))
    return q.order_by(Message.created_at.desc()).limit(200).all()


@router.patch("/messages/{msg_id}/read", response_model=MessageOut)
def mark_read(msg_id: int, db: Session = Depends(get_db)):
    m = db.get(Message, msg_id)
    if not m:
        raise HTTPException(404, "Message not found")
    m.read = True
    db.commit()
    return m


@router.put("/projects/{project_id}", response_model=ProjectOut)
def upsert_project(project_id: str, body: ProjectIn, db: Session = Depends(get_db)):
    if body.id != project_id:
        raise HTTPException(400, "Path id and body id differ")
    p = db.get(Project, project_id) or Project(id=project_id)
    for k, v in body.model_dump().items():
        setattr(p, k, v)
    db.add(p)
    db.commit()
    return p


@router.delete("/projects/{project_id}", status_code=204)
def delete_project(project_id: str, db: Session = Depends(get_db)):
    p = db.get(Project, project_id)
    if not p:
        raise HTTPException(404, "Project not found")
    db.delete(p)
    db.commit()

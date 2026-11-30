from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import Message
from ..schemas import ContactIn, ContactOut
from ..security import client_ip, contact_limiter

router = APIRouter(prefix="/api", tags=["contact"])


@router.post("/contact", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
def contact(body: ContactIn, request: Request, db: Session = Depends(get_db)):
    s = get_settings()
    contact_limiter.check(client_ip(request), s.contact_rate_limit, s.contact_rate_window_s)
    if body.website:  # honeypot tripped: accept silently, store nothing
        return ContactOut(id=None, status="received")
    msg = Message(name=body.name, email=str(body.email), body=body.message)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return ContactOut(id=msg.id, status="received")

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    tagline: str
    stack: list[str]
    highlights: list[str]
    repo: str
    demo: str


class ProjectIn(BaseModel):
    id: str = Field(min_length=1, max_length=64, pattern=r"^[a-z0-9-]+$")
    name: str = Field(min_length=1, max_length=200)
    tagline: str = Field(default="", max_length=500)
    stack: list[str] = Field(default_factory=list, max_length=30)
    highlights: list[str] = Field(default_factory=list, max_length=20)
    repo: str = Field(default="", max_length=500)
    demo: str = Field(default="", max_length=500)
    sort_order: int = 0


class PublicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    title: str
    venue: str
    status: str
    url: str
    plain: str


class ContactIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    message: str = Field(min_length=1, max_length=5000)
    website: str = Field(default="", max_length=200)  # honeypot: humans leave this empty

    @field_validator("name", "message")
    @classmethod
    def strip_nonblank(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be blank")
        return v


class ContactOut(BaseModel):
    id: int | None
    status: str


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    body: str
    created_at: datetime
    read: bool

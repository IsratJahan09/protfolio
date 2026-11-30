import os

os.environ["DATABASE_URL"] = "sqlite:///./test_nexora.db"
os.environ["ADMIN_TOKEN"] = "test-admin-token"
os.environ["CONTACT_RATE_LIMIT"] = "3"

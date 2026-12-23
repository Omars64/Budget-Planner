"""Add seasonal event schedules; keep all existing island profiles."""
from alembic import op
from api.models import ExploreEvent

revision = 'ae8a741b2900'
down_revision = 'ea630f1b2700'
branch_labels = depends_on = None


def upgrade():
    ExploreEvent.__table__.create(op.get_bind(), checkfirst=True)


def downgrade():
    # Retain schedules and earned rewards if the application is rolled back.
    pass

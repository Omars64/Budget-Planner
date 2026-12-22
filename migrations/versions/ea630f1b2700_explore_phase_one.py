"""Optional Savings Island progress and installation-wide availability."""
from alembic import op
from api.models import ExploreConfig, ExploreProfile

revision = 'ea630f1b2700'
down_revision = 'ce7fd969ab1b'
branch_labels = depends_on = None


def upgrade():
    ExploreConfig.__table__.create(op.get_bind(), checkfirst=True)
    ExploreProfile.__table__.create(op.get_bind(), checkfirst=True)


def downgrade():
    # Keep progress and availability across rollback of the app.
    pass

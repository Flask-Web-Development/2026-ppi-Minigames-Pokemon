"""alinhar banco aos modelos atuais

Revision ID: 1a3b378f8d74
Revises: 3d8b541748e4
"""

from alembic import op
import sqlalchemy as sa


revision = '1a3b378f8d74'
down_revision = '3d8b541748e4'
branch_labels = None
depends_on = None


def coluna_existe(tabela, coluna):
    inspetor = sa.inspect(op.get_bind())

    if not inspetor.has_table(tabela):
        return False

    colunas = inspetor.get_columns(tabela)

    return any(c["name"] == coluna for c in colunas)


def upgrade():
    if coluna_existe('postagem', 'visibilidade'):
        with op.batch_alter_table('postagem', schema=None) as batch_op:
            batch_op.drop_column('visibilidade')


def downgrade():
    if not coluna_existe('postagem', 'visibilidade'):
        with op.batch_alter_table('postagem', schema=None) as batch_op:
            batch_op.add_column(
                sa.Column('visibilidade', sa.String(length=20), nullable=True)
            )
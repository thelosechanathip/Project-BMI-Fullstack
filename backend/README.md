#### Migrate Database
```bash
alembic revision --autogenerate -m "init tables"
```

#### Update Database
```bash
alembic upgrade head
```
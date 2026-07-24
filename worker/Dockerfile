# Stage 1: Build
FROM python:3.9-slim AS builder

WORKDIR /app

# Create a virtual environment and install dependencies
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Stage 2: Production runtime
FROM python:3.9-slim AS runner

WORKDIR /app

# Ensure output is unbuffered
ENV PYTHONUNBUFFERED=1

# Create non-root user
RUN addgroup --gid 1001 workerapp && \
    adduser --uid 1001 --gid 1001 --disabled-password --gecos "" workeruser

# Copy virtual environment from builder
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# Copy app source
COPY --chown=workeruser:workerapp . .

USER workeruser

CMD ["python", "worker.py"]

# ---- build stage: install dependencies into a virtual environment --------------------------
FROM python:3.12-slim AS build
WORKDIR /app
RUN python -m venv /venv
ENV PATH="/venv/bin:$PATH"
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ---- runtime stage: only what the service needs, as a non-root user -------------------------
FROM python:3.12-slim
WORKDIR /app
COPY --from=build /venv /venv
ENV PATH="/venv/bin:$PATH" PYTHONUNBUFFERED=1 MODEL_DIR=/app/artifacts
RUN useradd --create-home --uid 10001 appuser
COPY churn_service/ churn_service/
COPY artifacts/ artifacts/
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1
CMD ["uvicorn", "churn_service.app:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]

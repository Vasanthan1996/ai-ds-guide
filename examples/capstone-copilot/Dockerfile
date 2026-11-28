FROM python:3.12-slim AS build
RUN python -m venv /venv
ENV PATH="/venv/bin:$PATH"
COPY capstone-copilot/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

FROM python:3.12-slim
COPY --from=build /venv /venv
ENV PATH="/venv/bin:$PATH" PYTHONUNBUFFERED=1
RUN useradd --create-home --uid 10001 appuser
WORKDIR /srv/examples
# the copilot reuses the agent kit and the handbook data from the guide repository
COPY agent-kit/ agent-kit/
COPY capstone-copilot/ capstone-copilot/
COPY --chown=appuser data/ /srv/static/data/
WORKDIR /srv/examples/capstone-copilot
USER appuser
EXPOSE 8000
HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1
CMD ["uvicorn", "copilot.api:app", "--host", "0.0.0.0", "--port", "8000"]

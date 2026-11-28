# Kaveri HR Assistant (Part 9.7 example)

A small but complete RAG application over the fictional Kaveri Analytics employee handbook.

```bash
pip install -r requirements.txt
python ../../scripts/data/make_handbook.py      # creates static/data/handbook/ if missing
streamlit run app.py                             # chat UI on http://localhost:8501
uvicorn api:app --reload --port 8000             # REST API; docs on http://localhost:8000/docs
```

Without `ANTHROPIC_API_KEY` the assistant uses an offline extractive answerer (it returns the best-matching
handbook sentence with its citation). Set the key to generate answers with Claude.

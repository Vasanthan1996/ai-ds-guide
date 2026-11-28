# Design: CSV batch scoring upload

## Overview
Add `POST /predict/upload` to `churn_service/app.py`. It accepts a multipart CSV file, validates it with the existing
`Customer` Pydantic model row by row, scores valid files with the existing pipeline in one `predict_proba` call, and
returns a list of `Prediction` objects.

## Components
- `parse_upload(file) -> pandas.DataFrame`: reads the CSV, checks required columns and the 10,000-row limit.
- `validate_rows(df) -> list[Customer]`: converts rows to `Customer`, collecting row-numbered errors.
- Reuses `predict_batch` for scoring, metrics and the prediction log (so monitoring needs no change).

## Error handling
| Case | Status | Body |
|---|---|---|
| missing columns | 422 | `{"missing_columns": [...]}` |
| invalid rows | 422 | `{"errors": [{"row": 7, "field": "plan", "message": "..."}]}` |
| more than 10,000 rows | 413 | `{"detail": "max 10000 rows"}` |

## Testing
Unit tests for `parse_upload` and `validate_rows`; API tests for each acceptance criterion in `requirements.md`.

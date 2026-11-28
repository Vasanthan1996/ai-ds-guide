# Requirements: CSV batch scoring upload

## Introduction
The retention team wants to score a list of customers by uploading a CSV file instead of calling the API once per customer.

## Requirement 1 — Upload and score
**User story:** As a retention analyst, I want to upload a CSV of customers, so that I get churn scores for all of them in one step.

### Acceptance criteria
1.1 WHEN a valid CSV file is uploaded to `POST /predict/upload` THE SYSTEM SHALL return one churn probability per input row, in the input order.
1.2 WHEN scoring succeeds THE SYSTEM SHALL include the model version in the response.
1.3 THE SYSTEM SHALL accept files of up to 10,000 rows.

## Requirement 2 — Invalid input
**User story:** As a retention analyst, I want clear errors for bad files, so that I can fix them quickly.

### Acceptance criteria
2.1 IF the file is missing a required column THEN THE SYSTEM SHALL respond with HTTP 422 and list the missing columns.
2.2 IF a row fails validation THEN THE SYSTEM SHALL report the row number and the field that failed.
2.3 IF the file has more than 10,000 rows THEN THE SYSTEM SHALL respond with HTTP 413.
2.4 The system should handle bad files gracefully and be user-friendly.

## Requirement 3 — Operations
**User story:** As an ML engineer, I want uploads to be observable, so that monitoring covers batch traffic too.

### Acceptance criteria
3.1 WHILE an upload is being scored THE SYSTEM SHALL record each prediction in the prediction log.
3.2 WHEN an upload completes THE SYSTEM SHALL increment the predictions counter by the number of rows and record the latency, and send an email to the analyst.

# Implementation plan

- [ ] 1. Upload parsing
  - [ ] 1.1 Implement `parse_upload` with required-column and row-limit checks (Requirements 1.3, 2.1, 2.3)
  - [ ] 1.2 Unit tests for missing columns and the row limit
- [ ] 2. Row validation
  - [ ] 2.1 Implement `validate_rows` returning row-numbered errors (Requirement 2.2)
  - [ ] 2.2 Unit tests with one invalid row in the middle of a file
- [ ] 3. Endpoint
  - [ ] 3.1 Add `POST /predict/upload` reusing `predict_batch` (Requirements 1.1, 1.2, 3.1, 3.2)
  - [ ] 3.2 API tests for each acceptance criterion
- [ ] 4. Documentation
  - [ ] 4.1 Add an example `curl` upload to README.md

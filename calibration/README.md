# Calibration Layer (PROMIS Alignment)

This folder contains domain-wise calibration to align adaptive survey T-scores to PROMIS SF.

## How to use
1. Load `calibration_config.json`.
2. Call `applyCalibration(domain, surveyRaw, config)` (JS) or `apply_calibration(domain, survey_raw, config)` (Python).

- **Linear (recommended)**: `survey_cal = (survey_raw - a) / b`
- **Bias-only**: `survey_cal = survey_raw - bias`

## Domains
PF, PI, SR, D, A, F — coefficients were estimated from `scored_output3-1.csv`.

Switch method per domain by passing `method='bias_only'` if you prefer intercept-only correction for high R² domains.

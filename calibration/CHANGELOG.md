## Calibration Profile Change (Production)

- **Preferred modes locked**:
  - Linear: PF, PI, F
  - Bias-only: A, D, SR
- Rationale: linear reduces slope drift for PF/PI/F; bias-only avoids overcorrection in A/D/SR.

## Profile Update
- PF & PI switched to bias-only (linear increased RMSE).
- SR kept linear (accuracy gain).
- F kept linear, A/D kept bias-only.

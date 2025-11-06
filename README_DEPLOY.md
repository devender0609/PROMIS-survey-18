# PROMIS CAT — merged production build
This bundle merges:
- Routing logic (SE-based stopping + threshold refinement) from 2025-10-17 hotfix
- Calibration & UI packaging from 2025-10-28 model

Key files:
- assets/crosswalk.json  <-- contains both routing + models
- calibration/*          <-- calibration metadata
- reports/*              <-- accuracy table + Bland–Altman plots

Deploy:
- Serve index.html / survey.html as static assets, ensure same-origin for assets/ and calibration/.
- survey.html uses _survey_script.js; results.html uses _results_script.js.


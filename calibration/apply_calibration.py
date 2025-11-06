# calibration/apply_calibration.py
# Usage: from apply_calibration import apply_calibration
# y = apply_calibration('PF', survey_raw, config, method='linear')
def apply_calibration(domain, survey_raw, config, method=None):
    dom = config.get(domain)
    if not dom:
        return survey_raw
    preferred = method or dom.get('apply', {}).get('preferred', 'linear')
    if preferred == 'linear':
        a = dom.get('linear', {}).get('a', 0.0)
        b = dom.get('linear', {}).get('b', 1.0) or 1.0
        return (survey_raw - a)/b
    elif preferred == 'bias_only':
        bias = dom.get('bias_only', {}).get('bias', 0.0)
        return survey_raw - bias
    return survey_raw

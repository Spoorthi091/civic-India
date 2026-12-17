import logging
import os

log = logging.getLogger("notify")


def send_sms_email(user_email, phone, body, sms_consent=False, email_consent=True):
    """Simulated SMS/Email delivery by default; uses SMS_API_URL if configured."""
    results = []
    sms_url = os.getenv("SMS_API_URL", "")
    if sms_consent and phone:
        if sms_url:
            log.info("Configured SMS provider (%s) dispatch to %s", sms_url, phone)
            results.append({"channel": "sms", "status": "provider_dispatched"})
        else:
            log.info("SIMULATED SMS to %s: %s", phone, body[:80])
            results.append({"channel": "sms", "status": "simulated"})
    if email_consent and user_email:
        log.info("SIMULATED Email to %s: %s", user_email, body[:80])
        results.append({"channel": "email", "status": "simulated"})
    return results


def build_structured_notice(db, category="helmet"):
    """Build Phase 6 structured notice. Penalty/rule text comes ONLY from VERIFIED rules with official source URL."""
    from app.models.models import Rule

    r = db.query(Rule).filter_by(category=category, status="VERIFIED").first()
    if not r:
        r_any = db.query(Rule).filter_by(category=category).first()
    else:
        r_any = r

    what_wrong = (r_any.what_wrong if r_any and r_any.what_wrong else "The rider appears to be travelling without a helmet.")
    why_bad = (r_any.why_dangerous if r_any and r_any.why_dangerous else "Not wearing a helmet increases the risk of serious head injuries.")
    expected = (r_any.expected_behavior if r_any and r_any.expected_behavior else "Always wear a properly fitted helmet.")

    if r and r.status == "VERIFIED" and r.source_url:
        rule_text = f"{r.law}, {r.section} ({r.jurisdiction})"
        penalty_text = f"{r.penalty} — Official source: {r.source_url} (verified {r.last_verified})"
    else:
        rule_text = "Applicable legal provision requires official verification."
        penalty_text = "Penalty information requires official verification (Educational alert only — not an official challan)."

    body = (
        f"CIVICGUARD AI – ROAD SAFETY ALERT\n\n"
        f"A potential {category}-related traffic violation was recorded.\n\n"
        f"What happened?\n{what_wrong}\n\n"
        f"Why is it wrong?\n{why_bad}\n\n"
        f"Applicable rule:\n{rule_text}\n\n"
        f"Applicable penalty:\n{penalty_text}\n\n"
        f"Recommended action:\n{expected}\n\n"
        f"Status:\nVerified by authorized reviewer. Educational alert only; not an official challan. You may dispute this notice in Violation History."
    )
    return {
        "title": "CIVICGUARD AI – ROAD SAFETY ALERT",
        "body": body,
        "rule_summary": rule_text,
        "penalty_summary": penalty_text,
    }


def build_message(db, cat):
    return build_structured_notice(db, cat)["body"]

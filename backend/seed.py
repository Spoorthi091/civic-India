"""Initialize database, seed demo accounts (admin, reviewer, citizen), and seed the 8 civic & traffic rules."""
import os
from app.database.db import Base, engine, Session
from app.models.models import Rule, User
from app.services.security import hash_pw

Base.metadata.create_all(engine)
db = Session()

DEMO_USERS = [
    {
        "email": os.environ.get("ADMIN_EMAIL", "admin@civicguard.in"),
        "password": os.environ.get("ADMIN_PASSWORD", "Admin@12345"),
        "role": "admin",
        "full_name": "Agentix Admin",
        "consent_notifications": True,
    },
    {
        "email": "reviewer@civicguard.in",
        "password": "Reviewer@12345",
        "role": "reviewer",
        "full_name": "Safety Reviewer",
        "consent_notifications": True,
    },
    {
        "email": "citizen@civicguard.in",
        "password": "Citizen@12345",
        "role": "citizen",
        "full_name": "Aarav Sharma",
        "phone": "+91-9000000001",
        "vehicle_number": "TS09AB1234",
        "preferred_language": "en",
        "consent_notifications": True,
        "sms_consent": True,
        "email_consent": True,
        "in_app_consent": True,
    },
]

for u in DEMO_USERS:
    if not db.query(User).filter_by(email=u["email"]).first():
        db.add(
            User(
                email=u["email"],
                pw=hash_pw(u["password"]),
                role=u["role"],
                full_name=u.get("full_name", ""),
                phone=u.get("phone", ""),
                vehicle_number=u.get("vehicle_number", ""),
                preferred_language=u.get("preferred_language", "en"),
                consent_notifications=u.get("consent_notifications", False),
                sms_consent=u.get("sms_consent", False),
                email_consent=u.get("email_consent", True),
                in_app_consent=u.get("in_app_consent", True),
            )
        )

INITIAL_RULES = [
    {
        "category": "helmet",
        "title": "Riding without a helmet",
        "description": "Operating or riding pillion on a two-wheeler on a public road without wearing protective headgear.",
        "what_wrong": "The rider or pillion passenger is travelling on a two-wheeler without a properly strapped protective helmet.",
        "why_dangerous": "Two-wheeler riders are highly exposed in collisions. Not wearing a helmet dramatically increases the risk of fatal head and brain injuries.",
        "expected_behavior": "Always wear a BIS-certified, properly strapped helmet for both rider and pillion passenger on every trip.",
        "law": "Motor Vehicles Act, 1988 (Central) / State Rules",
        "section": "Subject to official verification",
        "penalty": "Pending Official Verification",
        "additional_punishment": "Mandatory road-safety counselling or licence endorsement per state rules",
        "repeat_offense_penalty": "Escalated fine & potential licence suspension on repeat violation (Pending Official Verification)",
        "jurisdiction": "India (Central / State-specific)",
        "source_url": "",
        "last_verified": "Pending Official Verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "seatbelt",
        "title": "Driving without a seatbelt",
        "description": "Driving or travelling in a four-wheeler without fastening the safety belt.",
        "what_wrong": "The driver or passenger is travelling in a motor vehicle without wearing a fastened seatbelt.",
        "why_dangerous": "During sudden braking or a collision, unrestrained occupants can be thrown against the windshield or ejected from the vehicle.",
        "expected_behavior": "Fasten your seatbelt before starting the vehicle and ensure all front and rear passengers are buckled up.",
        "law": "Motor Vehicles Act, 1988 (Central) / State Rules",
        "section": "Subject to official verification",
        "penalty": "Pending Official Verification",
        "additional_punishment": "Mandatory road-safety counselling or licence endorsement per state rules",
        "repeat_offense_penalty": "Escalated fine & potential licence suspension on repeat violation (Pending Official Verification)",
        "jurisdiction": "India (Central / State-specific)",
        "source_url": "",
        "last_verified": "Pending Official Verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "red_light",
        "title": "Red-light violations",
        "description": "Crossing the stop line or intersection when the traffic signal displays red.",
        "what_wrong": "The vehicle crossed the intersection or stop line against a red traffic signal.",
        "why_dangerous": "Jumping a red light causes high-speed side-impact collisions with cross-traffic and endangers pedestrians using the crosswalk.",
        "expected_behavior": "Slow down on amber, come to a complete stop behind the stop line on red, and proceed only when the signal turns green.",
        "law": "Motor Vehicles Act, 1988 / Rules of the Road Regulations",
        "section": "Requires official verification",
        "penalty": "Penalty information requires official verification",
        "jurisdiction": "India (Central / State-specific)",
        "source_url": "",
        "last_verified": "Pending verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "wrong_side",
        "title": "Wrong-side driving",
        "description": "Driving against the designated flow of traffic on a one-way street or divided carriageway.",
        "what_wrong": "The vehicle was driven against the permitted direction of traffic flow.",
        "why_dangerous": "Wrong-side driving creates sudden head-on collision hazards, confuses oncoming drivers, and blocks emergency lanes.",
        "expected_behavior": "Always follow directional signs and use designated U-turns rather than driving against oncoming traffic.",
        "law": "Motor Vehicles Act, 1988 / Rules of the Road Regulations",
        "section": "Requires official verification",
        "penalty": "Penalty information requires official verification",
        "jurisdiction": "India (Central / State-specific)",
        "source_url": "",
        "last_verified": "Pending verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "illegal_parking",
        "title": "Illegal parking",
        "description": "Parking in no-parking zones, on footpaths, near junctions, or blocking emergency access.",
        "what_wrong": "The vehicle was parked in a restricted zone, footpath, or carriageway obstructing traffic or pedestrians.",
        "why_dangerous": "Illegal parking forces pedestrians onto busy roads, reduces visibility at intersections, and delays ambulances and fire engines.",
        "expected_behavior": "Park only in authorized parking bays and keep footpaths, fire hydrants, and road corners clear.",
        "law": "Motor Vehicles Act, 1988 / Municipal Traffic Bylaws",
        "section": "Requires official verification",
        "penalty": "Penalty information requires official verification",
        "jurisdiction": "State / Municipal Jurisdiction",
        "source_url": "",
        "last_verified": "Pending verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "littering",
        "title": "Littering",
        "description": "Throwing garbage, plastic, wrappers, or waste in public streets, parks, or open spaces.",
        "what_wrong": "Solid waste or litter was discarded in a public area instead of a designated waste bin.",
        "why_dangerous": "Littering clogs storm-water drains, causes urban flooding, spreads vector-borne diseases, and harms stray animals.",
        "expected_behavior": "Hold onto waste until you find a dustbin and segregate wet and dry waste as per municipal guidelines.",
        "law": "Solid Waste Management Rules / Municipal Bylaws",
        "section": "Requires official verification",
        "penalty": "Penalty information requires official verification",
        "jurisdiction": "Municipal / Local Body",
        "source_url": "",
        "last_verified": "Pending verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "public_property",
        "title": "Public property damage",
        "description": "Vandalizing, defacing, or damaging public buses, benches, streetlights, signboards, or walls.",
        "what_wrong": "Public infrastructure or civic property was damaged, defaced, or rendered unusable.",
        "why_dangerous": "Damaged streetlights, traffic signs, and public facilities endanger citizens and divert taxpayer funds from essential services.",
        "expected_behavior": "Respect and protect shared public infrastructure and report damaged civic assets through the Report Issue page.",
        "law": "Prevention of Damage to Public Property Act, 1984",
        "section": "Requires official verification",
        "penalty": "Penalty information requires official verification",
        "jurisdiction": "India (Central / State-specific)",
        "source_url": "",
        "last_verified": "Pending verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
    {
        "category": "water_pollution",
        "title": "River and water pollution",
        "description": "Dumping waste, plastics, untreated sewage, or non-biodegradable materials into rivers, lakes, or ponds.",
        "what_wrong": "Waste or pollutants were discharged into a natural water body or river.",
        "why_dangerous": "Polluting rivers and lakes contaminates drinking water sources, destroys aquatic ecosystems, and causes waterborne illnesses.",
        "expected_behavior": "Keep rivers, lakes, and canals free of plastic, garbage, and chemicals; use designated eco-friendly immersion/disposal sites.",
        "law": "Water (Prevention and Control of Pollution) Act, 1974 / Environment Rules",
        "section": "Requires official verification",
        "penalty": "Penalty information requires official verification",
        "jurisdiction": "India (Central / State Pollution Control Board)",
        "source_url": "",
        "last_verified": "Pending verification",
        "status": "UNVERIFIED",
        "is_educational_only": True,
    },
]

for r in INITIAL_RULES:
    if not db.query(Rule).filter_by(category=r["category"]).first():
        db.add(Rule(**r))

db.commit()
print("Database seeded: demo users and 8 civic/traffic rules ready.")

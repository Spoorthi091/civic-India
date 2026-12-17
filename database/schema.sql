CREATE TABLE users(id SERIAL PRIMARY KEY, email TEXT UNIQUE, pw TEXT, role TEXT DEFAULT 'citizen', consent_notifications BOOLEAN DEFAULT FALSE);
CREATE TABLE detections(id SERIAL PRIMARY KEY, category TEXT DEFAULT 'helmet', confidence REAL, evidence_path TEXT, status TEXT DEFAULT 'pending', user_id INT, reviewer_id INT, created TIMESTAMP DEFAULT now(), note TEXT, source TEXT DEFAULT 'model', uploader INT);
CREATE TABLE notifications(id SERIAL PRIMARY KEY, user_id INT, body TEXT, created TIMESTAMP DEFAULT now());
CREATE TABLE reports(id SERIAL PRIMARY KEY, user_id INT, kind TEXT, description TEXT, lat REAL, lng REAL, status TEXT DEFAULT 'open', created TIMESTAMP DEFAULT now());
CREATE TABLE audit_logs(id SERIAL PRIMARY KEY, actor INT, action TEXT, created TIMESTAMP DEFAULT now());
CREATE TABLE appeals(id SERIAL PRIMARY KEY, detection_id INT, user_id INT, reason TEXT, status TEXT DEFAULT 'open', decision TEXT DEFAULT '', created TIMESTAMP DEFAULT now());
CREATE TABLE rules(id SERIAL PRIMARY KEY, category TEXT, description TEXT, law TEXT, section TEXT, penalty TEXT, jurisdiction TEXT DEFAULT 'India', source_url TEXT, last_verified TEXT, status TEXT DEFAULT 'UNVERIFIED');
CREATE TABLE progress(id SERIAL PRIMARY KEY, user_id INT, topic TEXT, score INT, created TIMESTAMP DEFAULT now());
CREATE TABLE support(id SERIAL PRIMARY KEY, kind TEXT, email TEXT, message TEXT);
